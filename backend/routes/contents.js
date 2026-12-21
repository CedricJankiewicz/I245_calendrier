/***********************************************************************************************************************
 * Program name :          contents.js
 * Description :           router for the contents CRUD routes
 * Author :                Cédric Jankiewicz
 * Creation date :         24.02.2026
 * Modified by :           Gatien Clerc
 * Modification date :     21.12.2026
 * Version :               1.0.0
 *----------------------------------------------------------------------------------------------------------------------
 * CHANGES (21.12.2026) - adapted to create_db.sql, table `contents` (id, content) :
 *  - Replaces genres.js (old table "genres": name) : the file is renamed contents.js and every query now targets the
 *    table "contents" (id, content).
 *  - The only field is now "content" (max 250 characters, unique) instead of "name" (max 45).
 *  - The body is read by field name instead of Object.values(req.body)[0], so the key order no longer matters.
 *  - Validation is done in validateContent() before the query (type, length, range).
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
const contentsRouter = express.Router();  // Router for http://localhost:3000/api/contents
const COLUMNS = ["id", "content"];

/**
 * Checks the body of a content
 * @returns {string|null} the error message, or null if everything is valid
 */
function validateContent({content}) {
    if (content == null) return "At least one mandatory parameter is empty.";
    if (typeof content !== "string" || content.trim() === "" || content.length > 250)
        return "The content must be a non-empty string of 250 characters maximum.";
    return null;
}

/* Create *************************************************************************************************************/
contentsRouter.post("/", async (req, res) => {
    try {
        const error = validateContent(req.body);
        if (error) return res.status(400).json({error});

        const {content} = req.body;
        const created = await CRUD.createInEntity("contents", ["content"], [content]);
        res.status(201).json(created);
    }
    catch (error) {
        handleError(res, error);
    }
});

/* Read ***************************************************************************************************************/
contentsRouter.get("/", async (req, res) => {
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

        const all = await CRUD.getAllFromEntity("contents", column, filter, limit);
        res.status(200).json(all);
    }
    catch (error) {
        handleError(res, error);
    }
});

contentsRouter.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "The id must be a positive integer."});
        }

        const rows = await CRUD.getFromEntityById("contents", id);
        if (!rows || rows.length === 0) {
            return res.status(404).json({error: "Content not found."});
        }
        res.status(200).json(rows[0]);
    }
    catch (error) {
        handleError(res, error);
    }
});

/* Update *************************************************************************************************************/
contentsRouter.put("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "The id must be a positive integer."});
        }

        const error = validateContent(req.body);
        if (error) return res.status(400).json({error});

        const {content} = req.body;
        const updated = await CRUD.updateInEntity("contents", id, ["content"], [content]);
        res.status(200).json(updated);
    }
    catch (error) {
        handleError(res, error);
    }
});

/* Delete *************************************************************************************************************/
contentsRouter.delete("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "The id must be a positive integer."});
        }

        await CRUD.deleteFromEntity("contents", id);
        res.status(204).send();
    }
    catch (error) {
        handleError(res, error);
    }
});

/***********************************************************************************************************************
 *  Exports
 ***********************************************************************************************************************/
export default contentsRouter;
