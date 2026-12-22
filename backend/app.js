/***********************************************************************************************************************
 * Program name :           app.js
 * Description :            Main app of the API
 * Author :                 Cédric Jankiewicz
 * Creation date :          04.02.2026
 * Modified by :            Gatien Clerc
 * Modification date :      22.12.26
 * Version :                1.0.0
 **********************************************************************************************************************/
"use strict";

/***********************************************************************************************************************
 *  Imports
 **********************************************************************************************************************/
import express from 'express';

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