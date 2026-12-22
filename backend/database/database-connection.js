/***********************************************************************************************************************
 * Program name :           database/database-connection.js
 * Description :            Connects to the database and
 * Author :                 Thierry Perroud
 * Creation date :          11.02.2026
 * Modified by :            Gatien Clerc
 * Modification date :      21.12.2026
 * Version :                1.0.0
 *----------------------------------------------------------------------------------------------------------------------
 * CHANGES (22.12.2026, Gatien Clerc) :
 *  - New function CRUD.getBoxesOfCalendar(calendarId): returns the boxes of a calendar, sorted by day, each one with
 *    its contents (LEFT JOIN boxes -> boxes_contain_contents -> contents, parameterised query). Used by
 *    GET /api/calendars/:id so that a calendar is returned with its boxes.
 *  - Nothing else changed.
 **********************************************************************************************************************/
"use strict";

/***********************************************************************************************************************
 *  Imports
 **********************************************************************************************************************/
import mysql2 from "mysql2/promise";
import bcrypt from 'bcrypt';

/***********************************************************************************************************************
 *  Variables
 **********************************************************************************************************************/
// MySQL connection instance to the database
const connection = await mysql2.createConnection({
    host:       "localhost",
    user:       "I245",
    password:   "Pa$$w0rd",
    port:       3306,
    database:   "I245_Calendar"
});

// Checks if connected to the database
connection.connect((err) => {
    if (err) {
        console.error("Impossible de se connecter à la base de données." +
            "\nMot de passe incorrecte ou base de donnée inexistante.");
        return;
    }
    console.log("Connecté à la base de données");
});

/***********************************************************************************************************************
 *  Functions
 **********************************************************************************************************************/
const CRUD = {
    /*******************************************************************************************************************
     *  Create
     ******************************************************************************************************************/
    createInEntity: async (table, columns, data) => {
        const columnList = columns.map(col => `${col}`).join(', ');  // for 3 columns: 'col1, col2, col3'
        const placeholders = data.map(() => '?').join(', ');  // for 3 pieces of data: '?, ?, ?'

        // Example query: INSERT INTO table (col1, col2, col3) VALUES ('val1', 'val2', 'val3')
        const [result] = await connection.query(`INSERT INTO ${table} (${columnList}) VALUES (${placeholders})`, data);
        const rows = Object.fromEntries(columns.map((col, i) => [col, data[i]]));
        return {id: result.insertId, ...rows};
    },

    /* SPECIFIC TO AUTH ***********************************************************************************************/
    createAPIUser: async (username, password) => {
        // Hashing the password
        const hashPwd = await bcrypt.hash(password, 10)

        // Example query: INSERT INTO api_users (username, password) VALUES ("myUsername", "myHashedPassword")
        const [result] = await connection.query(
            `INSERT INTO api_users (username, password) VALUES (?, ?)`,
            [username, hashPwd]);
        return {id: result.insertId, username}
    },

    /*******************************************************************************************************************
     *  Read
     ******************************************************************************************************************/
    getAllFromEntity: async (table, column, filter, limit) => {
        let query = `SELECT * FROM ${table}`;                            // Selects everything
        if (column && filter) query += ` WHERE ${column} LIKE '%${filter}%'`;  // Adds a filter
        if (limit) query += ` LIMIT ${limit}`;                                 // Adds a limit

        // Example query: SELECT * FROM table WHERE column LIKE '%filter%' LIMIT 5
        const [rows] = await connection.query(query);
        return rows;
    },

    getFromEntityById: async (table, id) => {
        // Example query: SELECT * FROM table WHERE id = 1
        const [row] = await connection.query(`SELECT * FROM ${table} WHERE id = ${id}`);
        return row;
    },


    /* SPECIFIC TO CALENDARS ******************************************************************************************/
    getBoxesOfCalendar: async (calendarId) => {
        // One row per (box, content); a box without content still appears once, with content_id = NULL
        const [rows] = await connection.query(
            `SELECT b.id, b.title, b.day, b.calendar_id, c.id AS content_id, c.content
             FROM boxes b
             LEFT JOIN boxes_contain_contents bcc ON bcc.box_id = b.id
             LEFT JOIN contents c ON c.id = bcc.content_id
             WHERE b.calendar_id = ?
             ORDER BY b.day, b.id, c.id`, [calendarId]);

        // Groups the rows by box: [{id, title, day, calendar_id, contents: [{id, content}]}]
        const boxes = new Map();
        for (const row of rows) {
            if (!boxes.has(row.id)) {
                boxes.set(row.id, {id: row.id, title: row.title, day: row.day, calendar_id: row.calendar_id,
                    contents: []});
            }
            if (row.content_id !== null) boxes.get(row.id).contents.push({id: row.content_id, content: row.content});
        }
        return [...boxes.values()];
    },

    /* SPECIFIC TO AUTH ***********************************************************************************************/
    getAPIUser: async (login) => {
        // Example query: SELECT * from api_users WHERE username = "myUsername"
        const [row] = await connection.query(`SELECT * FROM api_users WHERE username = ?`, [login]);
        return row[0]
    },

    /*******************************************************************************************************************
     *  Update
     ******************************************************************************************************************/
    updateInEntity: async (table, id, columns, data) => {
        let setValues = columns.map(col => `${col} = ?`).join(', '); // For 2 columns: 'col1 = ?, col2 = ?'

        // Example query: UPDATE table SET col1 = val1, col2 = val2, col3 = val3
        await connection.query(`UPDATE ${table} SET ${setValues} WHERE id = ${id}`, data);
        const rows = Object.fromEntries(columns.map((col, i) => [col, data[i]]));
        return {id, ...rows};
    },

    /*******************************************************************************************************************
     *  Delete
     ******************************************************************************************************************/
    deleteFromEntity: async (table, id) => {
        // Example query: DELETE FROM table WHERE id = 3
        await connection.query(`DELETE FROM ${table} WHERE id = ${id}`);
        return {success: true};
    }
}

/***********************************************************************************************************************
 *  Exports
 **********************************************************************************************************************/
export { CRUD };  // import { CRUD } from ./database/database-connection.js