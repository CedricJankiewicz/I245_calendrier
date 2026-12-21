/***********************************************************************************************************************
 * Program name :          boxes_contain_contents.js
 * Description :           router for the boxes_contain_contents CRUD routes
 * Author :                Cédric Jankiewicz
 * Creation date :         04.03.2026
 * Modified by :           Gatien Clerc
 * Modification date :     21.12.2026
 * Version :               1.0.0
 *----------------------------------------------------------------------------------------------------------------------
 * CHANGES (21.12.2026) - adapted to create_db.sql, table `boxes_contain_contents` (id, box_id, content_id) :
 *  - Replaces games_has_genres.js (old table "games_has_genres": game_id, genre_id) : the file is renamed
 *    boxes_contain_contents.js and every query now targets the table "boxes_contain_contents" (id, box_id, content_id).
 *  - game_id becomes box_id and genre_id becomes content_id.
 *  - The body is read by field name instead of Object.values(req.body), so the key order no longer matters.
 *  - Validation is done in validateBoxcontentlink() before the query (type, length, range).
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
const boxesContainContentsRouter = express.Router();  // Router for http://localhost:3000/api/boxes_contain_contents
const COLUMNS = ["id", "box_id", "content_id"];

/**
 * Checks the body of a box-content link
 * @returns {string|null} the error message, or null if everything is valid
 */
function validateBoxcontentlink({box_id, content_id}) {
    if (box_id == null || content_id == null) return "At least one mandatory parameter is empty.";
    if (!Number.isInteger(Number(box_id)) || Number(box_id) < 1)
        return "The box_id must be a positive integer.";
    if (!Number.isInteger(Number(content_id)) || Number(content_id) < 1)
        return "The content_id must be a positive integer.";
    return null;
}

/* Create *************************************************************************************************************/
boxesContainContentsRouter.post("/", async (req, res) => {
    try {
        const error = validateBoxcontentlink(req.body);
        if (error) return res.status(400).json({error});

        const {box_id, content_id} = req.body;
        const created = await CRUD.createInEntity("boxes_contain_contents", ["box_id", "content_id"], [box_id, content_id]);
        res.status(201).json(created);
    }
    catch (error) {
        handleError(res, error);
    }
});

/* Read ***************************************************************************************************************/
boxesContainContentsRouter.get("/", async (req, res) => {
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

        const all = await CRUD.getAllFromEntity("boxes_contain_contents", column, filter, limit);
        res.status(200).json(all);
    }
    catch (error) {
        handleError(res, error);
    }
});

boxesContainContentsRouter.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "The id must be a positive integer."});
        }

        const rows = await CRUD.getFromEntityById("boxes_contain_contents", id);
        if (!rows || rows.length === 0) {
            return res.status(404).json({error: "Box-content link not found."});
        }
        res.status(200).json(rows[0]);
    }
    catch (error) {
        handleError(res, error);
    }
});

/* Update *************************************************************************************************************/
boxesContainContentsRouter.put("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "The id must be a positive integer."});
        }

        const error = validateBoxcontentlink(req.body);
        if (error) return res.status(400).json({error});

        const {box_id, content_id} = req.body;
        const updated = await CRUD.updateInEntity("boxes_contain_contents", id, ["box_id", "content_id"], [box_id, content_id]);
        res.status(200).json(updated);
    }
    catch (error) {
        handleError(res, error);
    }
});

/* Delete *************************************************************************************************************/
boxesContainContentsRouter.delete("/:id",  async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "The id must be a positive integer."});
        }

        await CRUD.deleteFromEntity("boxes_contain_contents", id);
        res.status(204).send();
    }
    catch (error) {
        handleError(res, error);
    }
});

/***********************************************************************************************************************
 *  Exports
 ***********************************************************************************************************************/
export default boxesContainContentsRouter;
