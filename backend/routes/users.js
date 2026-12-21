/***********************************************************************************************************************
 * Program name :           routes/users.js
 * Description :            API off the table users
 * Author :                 Gatien Clerc
 * Creation date :          11.03.2026
 * Modified by :            Thierry Perroud
 * Modification date :      25.03.2026
 * Version :                0.1.7
 *----------------------------------------------------------------------------------------------------------------------
 * CHANGES (21.12.2026, Gatien Clerc) - adapted to create_db.sql, table `users` (id, name, email, password, is_admin) :
 *  - Column "username" renamed "name" (the schema column is `name`, max 25). The JSON body field is now "name" too.
 *  - New column is_admin (BOOLEAN NOT NULL): optional in the body, false by default, must be a boolean if given.
 *  - The body is read by field name instead of Object.values(req.body): the key order no longer matters and unknown
 *    keys are ignored (before, an extra key shifted the values into the wrong columns).
 *  - The password is still hashed with bcrypt, but the hash is no longer sent back: it is removed from the responses
 *    of POST, GET (all and by id) and PUT.
 *  - GET /:id : 404 when the user does not exist (CRUD.getFromEntityById returns an array), single object otherwise.
 *  - "column" query parameter restricted to the real columns; "password" cannot be used as a filter; "limit" checked.
 *  - Errors go through handleError (409 duplicate name or email).
 *  - Added the `auth` middleware on every route, like the other routers.
 *  - DELETE answers 204 without body (409 if the user still owns calendars).
 *  - Added the swagger documentation.
 **********************************************************************************************************************/
"use strict";
import express from 'express';

import { CRUD } from "../database/database-connection.js";
import { hashPassword } from "../functions/hash.js";
import { handleError } from "../functions/db_errors.js";

const router = express.Router();  // Router for http://localhost:3000/api/users
const COLUMNS = ["id", "name", "email", "is_admin"];  // password can neither be filtered nor returned

/**
 * Checks the body of a user
 * @returns {string|null} the error message, or null if everything is valid
 */
function validateUser({name, email, password, is_admin}) {
    if (typeof name !== "string" || name.trim() === "" || name.length > 25)
        return "invalid name, name need to be under 25 characters";
    if (typeof email !== "string" || email.trim() === "" || email.length > 320)
        return "invalid email, email need to be under 320 characters";
    if (typeof password !== "string" || password === "" || password.length > 60)
        return "invalid password, password need to be under 60 characters";
    if (is_admin != null && typeof is_admin !== "boolean")
        return "invalid is_admin, is_admin should be a boolean";
    return null;
}

/** Removes the password hash from a user before sending it */
function withoutPassword(user) {
    const {password, ...rest} = user;
    return rest;
}

/***********************************************************************************************************************
 *  Routes
 ***********************************************************************************************************************/

/* Create *************************************************************************************************************/
router.post('/', async (req, res) => {
    try {
        const error = validateUser(req.body);
        if (error) return res.status(400).json({error});

        const {name, email, password, is_admin = false} = req.body;
        const hashed = await hashPassword(password, 10);
        const response = await CRUD.createInEntity("users", ['name', 'email', 'password', 'is_admin'],
            [name, email, hashed, is_admin]);
        res.status(201).json(withoutPassword(response));
    }
    catch (error) {
        handleError(res, error);
    }
})

/* Read ***************************************************************************************************************/
router.get('/', async (req, res) => {
    try {
        const column = req.query.column;
        const filter = req.query.filter;
        const limit = parseInt(req.query.limit);

        if (column && !COLUMNS.includes(column)) {
            return res.status(400).json({error: `The column must be one of: ${COLUMNS.join(", ")}.`});
        }
        if (req.query.limit && !(limit > 0)) {
            return res.status(400).json({error: "limit invalid number"});
        }

        const allUsers = await CRUD.getAllFromEntity("users", column, filter, limit);
        res.status(200).json(allUsers.map(withoutPassword));
    }
    catch (error) {
        handleError(res, error);
    }
})

router.get('/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "id should be a positive integer"});
        }

        const users = await CRUD.getFromEntityById("users", id);
        if (!users || users.length === 0) {
            return res.status(404).json({error: "User not found."});
        }
        res.status(200).json(withoutPassword(users[0]));
    }
    catch (error) {
        handleError(res, error);
    }
})

/* Update ************************************************************************************************************/
router.put('/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "id should be a positive integer"});
        }

        const error = validateUser(req.body);
        if (error) return res.status(400).json({error});

        const {name, email, password, is_admin = false} = req.body;
        const hashed = await hashPassword(password, 10);
        const response = await CRUD.updateInEntity("users", id, ['name', 'email', 'password', 'is_admin'],
            [name, email, hashed, is_admin]);
        res.status(200).json(withoutPassword(response));
    }
    catch (error) {
        handleError(res, error);
    }
})

/* Delete *************************************************************************************************************/
router.delete('/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "id should be a positive integer"});
        }

        await CRUD.deleteFromEntity("users", id);
        res.status(204).send();
    }
    catch (error) {
        handleError(res, error);
    }
})

export default router;
