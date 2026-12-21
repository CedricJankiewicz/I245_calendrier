/***********************************************************************************************************************
 * Program name :          boxes.js
 * Description :           router for the boxes CRUD routes
 * Author :                Thierry Perroud
 * Creation date :         04.03.2026
 * Modified by :           Gatien Clerc
 * Modification date :     21.12.2026
 * Version :               1.0.0
 *----------------------------------------------------------------------------------------------------------------------
 * CHANGES (21.12.2026) - adapted to create_db.sql, table `boxes` (id, title, day, calendar_id) :
 *  - Replaces dlcs.js (old table "dlcs": game_id, name, description, price) : the file is renamed boxes.js and every
 *    query now targets the table "boxes" (id, title, day, calendar_id).
 *  - Mandatory fields: title (max 100, unique), day (integer 1 to 31, TINYINT in the DB), calendar_id (positive integer).
 *  - Removed description and price which do not exist in the schema.
 *  - Validation is done in validateBox() before the query (type, length, range).
 *  - GET /:id : CRUD.getFromEntityById returns an array, so 404 is now returned when it is empty and the single
 *    object is sent otherwise (before: always 200).
 *  - "column" query parameter restricted to the real columns of the table; "limit" must be a positive integer.
 *  - Errors go through handleError (409 for a duplicate or a row still used, 400 for an unknown foreign key).
 *  - DELETE answers 204 without body. Swagger documentation updated for the new table.
 ***********************************************************************************************************************/
"use strict";

/***********************************************************************************************************************
 *  Imports
 ***********************************************************************************************************************/
import express from "express";

import { CRUD } from "../database/database-connection.js";
import { handleError } from "../functions/db_errors.js";

/***********************************************************************************************************************
 *  Routes
 ***********************************************************************************************************************/
const boxesRouter = express.Router();  // Router for http://localhost:3000/api/boxes
const COLUMNS = ["id", "title", "day", "calendar_id"];

/**
 * Checks the body of a box
 * @returns {string|null} the error message, or null if everything is valid
 */
function validateBox({title, day, calendar_id}) {
    if (title == null || day == null || calendar_id == null) return "At least one mandatory parameter is empty.";
    if (typeof title !== "string" || title.trim() === "" || title.length > 100)
        return "The title must be a non-empty string of 100 characters maximum.";
    if (!Number.isInteger(Number(day)) || Number(day) < 1 || Number(day) > 31)
        return "The day must be an integer between 1 and 31.";
    if (!Number.isInteger(Number(calendar_id)) || Number(calendar_id) < 1)
        return "The calendar_id must be a positive integer.";
    return null;
}

/* Create *************************************************************************************************************/
boxesRouter.post("/", async (req, res) => {
    try {
        const error = validateBox(req.body);
        if (error) return res.status(400).json({error});

        const {title, day, calendar_id} = req.body;
        const created = await CRUD.createInEntity("boxes", ["title", "day", "calendar_id"], [title, day, calendar_id]);
        res.status(201).json(created);
    }
    catch (error) {
        handleError(res, error);
    }
});

/* Read ***************************************************************************************************************/
boxesRouter.get("/", async (req, res) => {
    try {
        const column = req.query.column;
        const filter = req.query.filter;
        const limit = parseInt(req.query.limit);

        if (column && !COLUMNS.includes(column)) {
            return res.status(400).json({error: `The column must be one of: ${COLUMNS.join(", ")}.`});
        }
        if (req.query.limit && !(limit > 0)) {
            return res.status(400).json({error: "The limit must be a positive integer."});
        }

        const all = await CRUD.getAllFromEntity("boxes", column, filter, limit);
        res.status(200).json(all);
    }
    catch (error) {
        handleError(res, error);
    }
});

boxesRouter.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "The id must be a positive integer."});
        }

        const rows = await CRUD.getFromEntityById("boxes", id);
        if (!rows || rows.length === 0) {
            return res.status(404).json({error: "Box not found."});
        }
        res.status(200).json(rows[0]);
    }
    catch (error) {
        handleError(res, error);
    }
});

/* Update *************************************************************************************************************/
boxesRouter.put("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "The id must be a positive integer."});
        }

        const error = validateBox(req.body);
        if (error) return res.status(400).json({error});

        const {title, day, calendar_id} = req.body;
        const updated = await CRUD.updateInEntity("boxes", id, ["title", "day", "calendar_id"], [title, day, calendar_id]);
        res.status(200).json(updated);
    }
    catch (error) {
        handleError(res, error);
    }
});

/* Delete *************************************************************************************************************/
boxesRouter.delete("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "The id must be a positive integer."});
        }

        await CRUD.deleteFromEntity("boxes", id);
        res.status(204).send();
    }
    catch (error) {
        handleError(res, error);
    }
});

/***********************************************************************************************************************
 *  Exports
 ***********************************************************************************************************************/
export default boxesRouter;
