/***********************************************************************************************************************
 * Program name :           calendars.js
 * Description :            router for the calendars CRUD routes
 * Author :                 Thierry Perroud
 * Creation date :          25.02.2026
 * Modified by :            Gatien Clerc
 * Modification date :      22.12.2026
 * Version :                1.1.0
 *----------------------------------------------------------------------------------------------------------------------
 * CHANGES (21.12.2026) - adapted to create_db.sql, table `calendars` (id, name, link, user_id) :
 *  - Rewritten: it was a copy of the old "games" router (table "games", columns publisher_id/description/price).
 *    Every query now targets the table "calendars" with the columns name, link and user_id.
 *  - Validation fixed: removed the checks on variables that did not exist (publisher_id, description, price), which
 *    made POST crash. Now checks name (max 100), link (max 250) and user_id (positive integer).
 *  - GET /:id : CRUD.getFromEntityById returns an array, so 404 is now returned when it is empty and the single object
 *    is sent otherwise.
 *  - "column" query parameter restricted to the real columns of the table.
 *  - Errors go through handleError (409 duplicate name, 400 unknown user_id).
 *  - DELETE now answers 204 without body.
 *  - (22.12.2026) GET /:id now returns the calendar with its boxes: {id, name, link, user_id, boxes: [{id, title, day,
 *    calendar_id, contents: [{id, content, link_id}]}], sorted by day. Uses the new CRUD.getBoxesOfCalendar.
 *  - (22.12.2026) GET / (list) also returns the boxes (with their contents) of each calendar, same format as GET /:id.
 *  - (22.12.2026) Removed the `auth` middleware and the swagger comments: the API has no authentication.
 **********************************************************************************************************************/
"use strict";

/***********************************************************************************************************************
 *  Imports
 **********************************************************************************************************************/
import express from "express";

import { CRUD } from "../database/database-connection.js";
import { handleError } from "../functions/db_errors.js";

/***********************************************************************************************************************
 *  Routes
 **********************************************************************************************************************/
const calendarsRouter = express.Router();  // Router for http://localhost:3000/api/calendars
const COLUMNS = ["id", "name", "link", "user_id"];

/**
 * Checks the body of a calendar
 * @returns {string|null} the error message, or null if everything is valid
 */
function validateCalendar({name, link, user_id}) {
    if (name == null || link == null || user_id == null) return "At least one mandatory parameter is empty.";
    if (typeof name !== "string" || name.trim() === "" || name.length > 100)
        return "The name of the calendar must be a non-empty string of 100 characters maximum.";
    if (typeof link !== "string" || link.trim() === "" || link.length > 250)
        return "The link of the calendar must be a non-empty string of 250 characters maximum.";
    if (!Number.isInteger(Number(user_id)) || Number(user_id) < 1)
        return "The id of the user must be a positive integer.";
    return null;
}

/* Create *************************************************************************************************************/
calendarsRouter.post("/", async (req, res) => {
    try {
        const error = validateCalendar(req.body);
        if (error) return res.status(400).json({error});

        const {name, link, user_id} = req.body;
        const newCalendar = await CRUD.createInEntity("calendars", ["name", "link", "user_id"], [name, link, user_id]);
        res.status(201).json(newCalendar);
    }
    catch (error) {
        handleError(res, error);
    }
});

/* Read ***************************************************************************************************************/
calendarsRouter.get("/", async (req, res) => {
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

        const allCalendars = await CRUD.getAllFromEntity("calendars", column, filter, limit);

        // Each calendar is sent together with its boxes
        const withBoxes = await Promise.all(allCalendars.map(async (calendar) => ({
            ...calendar,
            boxes: await CRUD.getBoxesOfCalendar(calendar.id)
        })));
        res.status(200).json(withBoxes);
    }
    catch (error) {
        handleError(res, error);
    }
});

calendarsRouter.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "The id must be a positive integer."});
        }

        const calendars = await CRUD.getFromEntityById("calendars", id);
        if (!calendars || calendars.length === 0) {
            return res.status(404).json({error: "Calendar not found."});
        }

        // The calendar is sent together with its boxes
        const boxes = await CRUD.getBoxesOfCalendar(id);
        res.status(200).json({...calendars[0], boxes});
    }
    catch (error) {
        handleError(res, error);
    }
});

/* Update *************************************************************************************************************/
calendarsRouter.put("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "The id must be a positive integer."});
        }

        const error = validateCalendar(req.body);
        if (error) return res.status(400).json({error});

        const {name, link, user_id} = req.body;
        const updatedCalendar = await CRUD.updateInEntity("calendars", id, ["name", "link", "user_id"],
            [name, link, user_id]);
        res.status(200).json(updatedCalendar);
    }
    catch (error) {
        handleError(res, error);
    }
});

/* Delete *************************************************************************************************************/
calendarsRouter.delete("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({error: "The id must be a positive integer."});
        }

        await CRUD.deleteFromEntity("calendars", id);
        res.status(204).send();
    }
    catch (error) {
        handleError(res, error);
    }
});

/***********************************************************************************************************************
 *  Exports
 **********************************************************************************************************************/
export default calendarsRouter;