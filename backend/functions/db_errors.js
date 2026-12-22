/***********************************************************************************************************************
 * Program name :           functions/db_errors.js
 * Description :            Converts MySQL errors into proper HTTP responses
 * Author :                 Gatien Clerc
 * Creation date :          21.12.2026
 * Modified by :            -
 * Modification date :      -
 * Version :                1.0.0
 *----------------------------------------------------------------------------------------------------------------------
 * CHANGES (21.12.2026) :
 *  - New file. Shared by all the routers so that a duplicate or a bad foreign key coming from the I245_Calendar schema
 *    (create_db.sql) gives a clear 409 / 400 instead of a generic 500.
 **********************************************************************************************************************/
"use strict";

/**
 * Sends the right HTTP error for a caught error
 * @param res the express response
 * @param error the caught error
 */
export function handleError(res, error) {
    switch (error.code) {
        case "ER_DUP_ENTRY":                // UNIQUE index violated (users.name/email, calendars.name, boxes.title...)
            return res.status(409).json({error: "This value already exists (unique constraint)."});
        case "ER_NO_REFERENCED_ROW_2":      // foreign key points to a row that does not exist
            return res.status(400).json({error: "A referenced id (user, calendar, box or content) does not exist."});
        case "ER_ROW_IS_REFERENCED_2":      // row still used by another table (ON DELETE NO ACTION)
            return res.status(409).json({error: "This entry is still used by another table."});
        default:
            return res.status(500).json({error: error.message});
    }
}
