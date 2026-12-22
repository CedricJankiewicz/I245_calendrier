/***********************************************************************************************************************
 * Program name :           app.js
 * Description :            Main app of the API
 * Author :                 Cédric Jankiewicz
 * Creation date :          04.02.2026
 * Modified by :            Gatien Clerc
 * Modification date :      21.12.26
 * Version :                1.0.0
 *----------------------------------------------------------------------------------------------------------------------
 * CHANGES (21.12.2026, Gatien Clerc) - routers aligned with create_db.sql :
 *  - Imports updated: calendars.js, boxes.js (was dlcs.js), contents.js (was genres.js) and
 *    boxes_contain_contents.js (was games_has_genres.js).
 *  - gamesRouter renamed calendarsRouter and mounted on /api/calendars (was /api/games).
 *  - /api/dlcs -> /api/boxes, /api/genres -> /api/contents, /api/games_has_genres -> /api/boxes_contain_contents.
 *  - /api and /api/users are unchanged.
 **********************************************************************************************************************/
"use strict";

/***********************************************************************************************************************
 *  Imports
 **********************************************************************************************************************/
import express from 'express';

import apiUsersRouter from "./routes/api_users.js"
import calendarsRouter from "./routes/calendars.js";
import boxesRouter from "./routes/boxes.js";
import usersRouter from "./routes/users.js";
import contentsRouter from "./routes/contents.js";
import boxesContainContentsRouter from "./routes/boxes_contain_contents.js";

/***********************************************************************************************************************
 *  Express
 **********************************************************************************************************************/
const app = express();
const port = 3000;

// read JSON
app.use(express.json());

/***********************************************************************************************************************
 *  Routes
 **********************************************************************************************************************/

// API routes
app.get('/', (req, res) => {
    res.send('Welcome on the calendar API');
});

/***********************************************************************************************************************
 *  Routers
 **********************************************************************************************************************/
app.use('/api', apiUsersRouter);
app.use('/api/calendars', calendarsRouter);
app.use('/api/boxes', boxesRouter);
app.use('/api/users', usersRouter);
app.use('/api/contents', contentsRouter);
app.use('/api/boxes_contain_contents', boxesContainContentsRouter);


// start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});

export default app; // Export the app for testing