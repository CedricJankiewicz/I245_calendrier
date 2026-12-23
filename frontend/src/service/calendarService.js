/***********************************************************************************************************************
 * Program name :           CalendarService.js
 * Description :            Axios service to access the calendar API (backend of I245_calendrier)
 * Author :                 Gatien Clerc
 * Creation date :          22.12.2026
 * Modified by :            -
 * Modification date :      -
 * Version :                0.1
 *----------------------------------------------------------------------------------------------------------------------
 * NOTES (22.12.2026) :
 *  - Same structure as TMDBService.js (axios client + one function per route).
 *  - getBoxesOfCalendar() is the front version of CRUD.getBoxesOfCalendar of the backend: the SQL stays in the backend,
 *    here the boxes (with their contents) are read from GET /api/calendars/:id.
 *  - No token handling: there is no login/signin/logout in this service and no Authorization header is sent.
 *  - Needs a proxy "/api" -> http://localhost:3000 in vite.config.js (like "/tmdb" for TMDB).
 **********************************************************************************************************************/
/***********************************************************************************************************************
 * Imports
 **********************************************************************************************************************/
import axios from 'axios'

/***********************************************************************************************************************
 * API connexion
 **********************************************************************************************************************/
const apiClient = axios.create({
    baseURL: '/api/',
    headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
    }
})

/***********************************************************************************************************************
 * Functions
 **********************************************************************************************************************/
export default {
    /*******************************************************************************************************************
     * Calendars
     ******************************************************************************************************************/
    /**
     * Returns the list of all calendars, each one with its boxes and their contents
     * Route: GET /api/calendars
     *
     * @param column Enum ("id", "name", "link", "user_id"), optional, needs a filter
     * @param filter String, optional, needs a column
     * @param limit Integer, optional (1 or more)
     * @returns JSON
     */
    getCalendars(column, filter, limit) {
        const params = {}
        if (column && filter) { params.column = column; params.filter = filter }
        if (limit && limit > 0) params.limit = limit

        return apiClient.get('/calendars', {params})
    },

    /**
     * Returns a calendar with its boxes (sorted by day) and the contents of each box
     * Route: GET /api/calendars/:id
     *
     * @param calendarId Integer representing the ID of the calendar (must be 1 or more)
     * @returns JSON {id, name, link, user_id, boxes: [{id, title, day, calendar_id, contents: [{id, content, link_id}]}]}
     */
    getCalendar(calendarId) {
        if (!calendarId || calendarId < 1) return JSON.parse('{"error": "Invalid calendar ID."}')

        return apiClient.get(`/calendars/${calendarId}`)
    },

    /**
     * Returns only the boxes of a calendar (sorted by day), each one with its contents
     * Same result as the backend function CRUD.getBoxesOfCalendar, read through GET /api/calendars/:id
     *
     * @param calendarId Integer representing the ID of the calendar (must be 1 or more)
     * @returns Promise: the axios response, whose data is [{id, title, day, calendar_id, contents: [{id, content, link_id}]}]
     */
    getBoxesOfCalendar(calendarId) {
        if (!calendarId || calendarId < 1) return JSON.parse('{"error": "Invalid calendar ID."}')

        return apiClient.get(`/calendars/${calendarId}`).then((response) => ({...response, data: response.data.boxes}))
    },

    /**
     * Creates a calendar
     * Route: POST /api/calendars
     *
     * @param name String (100 characters max, unique)
     * @param link String (250 characters max)
     * @param userId Integer representing the ID of the owner (must be 1 or more)
     * @returns JSON
     */
    createCalendar(name, link, userId) {
        if (!name || !link || !userId || userId < 1) return JSON.parse('{"error": "Invalid calendar."}')

        return apiClient.post('/calendars', {name, link, user_id: userId})
    },

    /**
     * Updates a calendar
     * Route: PUT /api/calendars/:id
     *
     * @param calendarId Integer (must be 1 or more)
     * @param name String (100 characters max, unique)
     * @param link String (250 characters max)
     * @param userId Integer (must be 1 or more)
     * @returns JSON
     */
    updateCalendar(calendarId, name, link, userId) {
        if (!calendarId || calendarId < 1) return JSON.parse('{"error": "Invalid calendar ID."}')
        if (!name || !link || !userId || userId < 1) return JSON.parse('{"error": "Invalid calendar."}')

        return apiClient.put(`/calendars/${calendarId}`, {name, link, user_id: userId})
    },

    /**
     * Deletes a calendar (its boxes must be deleted first)
     * Route: DELETE /api/calendars/:id
     *
     * @param calendarId Integer (must be 1 or more)
     * @returns JSON
     */
    deleteCalendar(calendarId) {
        if (!calendarId || calendarId < 1) return JSON.parse('{"error": "Invalid calendar ID."}')

        return apiClient.delete(`/calendars/${calendarId}`)
    },

    /*******************************************************************************************************************
     * Boxes
     ******************************************************************************************************************/
    /**
     * Returns the list of all boxes
     * Route: GET /api/boxes
     *
     * @param column Enum ("id", "title", "day", "calendar_id"), optional, needs a filter
     * @param filter String, optional, needs a column
     * @param limit Integer, optional (1 or more)
     * @returns JSON
     */
    getBoxes(column, filter, limit) {
        const params = {}
        if (column && filter) { params.column = column; params.filter = filter }
        if (limit && limit > 0) params.limit = limit

        return apiClient.get('/boxes', {params})
    },

    /**
     * Returns a box
     * Route: GET /api/boxes/:id
     *
     * @param boxId Integer (must be 1 or more)
     * @returns JSON
     */
    getBox(boxId) {
        if (!boxId || boxId < 1) return JSON.parse('{"error": "Invalid box ID."}')

        return apiClient.get(`/boxes/${boxId}`)
    },

    /**
     * Creates a box
     * Route: POST /api/boxes
     *
     * @param title String (100 characters max, unique)
     * @param day Integer between 1 and 31
     * @param calendarId Integer (must be 1 or more)
     * @returns JSON
     */
    createBox(title, day, calendarId) {
        if (!title || !day || day < 1 || day > 31 || !calendarId || calendarId < 1) {
            return JSON.parse('{"error": "Invalid box."}')
        }

        return apiClient.post('/boxes', {title, day, calendar_id: calendarId})
    },

    /**
     * Updates a box
     * Route: PUT /api/boxes/:id
     *
     * @param boxId Integer (must be 1 or more)
     * @param title String (100 characters max, unique)
     * @param day Integer between 1 and 31
     * @param calendarId Integer (must be 1 or more)
     * @returns JSON
     */
    updateBox(boxId, title, day, calendarId) {
        if (!boxId || boxId < 1) return JSON.parse('{"error": "Invalid box ID."}')
        if (!title || !day || day < 1 || day > 31 || !calendarId || calendarId < 1) {
            return JSON.parse('{"error": "Invalid box."}')
        }

        return apiClient.put(`/boxes/${boxId}`, {title, day, calendar_id: calendarId})
    },

    /**
     * Deletes a box (its content links must be deleted first)
     * Route: DELETE /api/boxes/:id
     *
     * @param boxId Integer (must be 1 or more)
     * @returns JSON
     */
    deleteBox(boxId) {
        if (!boxId || boxId < 1) return JSON.parse('{"error": "Invalid box ID."}')

        return apiClient.delete(`/boxes/${boxId}`)
    },

    /*******************************************************************************************************************
     * Contents
     ******************************************************************************************************************/
    /**
     * Returns the list of all contents
     * Route: GET /api/contents
     *
     * @param column Enum ("id", "content"), optional, needs a filter
     * @param filter String, optional, needs a column
     * @param limit Integer, optional (1 or more)
     * @returns JSON
     */
    getContents(column, filter, limit) {
        const params = {}
        if (column && filter) { params.column = column; params.filter = filter }
        if (limit && limit > 0) params.limit = limit

        return apiClient.get('/contents', {params})
    },

    /**
     * Returns a content
     * Route: GET /api/contents/:id
     *
     * @param contentId Integer (must be 1 or more)
     * @returns JSON
     */
    getContent(contentId) {
        if (!contentId || contentId < 1) return JSON.parse('{"error": "Invalid content ID."}')

        return apiClient.get(`/contents/${contentId}`)
    },

    /**
     * Creates a content
     * Route: POST /api/contents
     *
     * @param content String (250 characters max, unique)
     * @returns JSON
     */
    createContent(content) {
        if (!content) return JSON.parse('{"error": "A content is mandatory."}')

        return apiClient.post('/contents', {content})
    },

    /**
     * Updates a content
     * Route: PUT /api/contents/:id
     *
     * @param contentId Integer (must be 1 or more)
     * @param content String (250 characters max, unique)
     * @returns JSON
     */
    updateContent(contentId, content) {
        if (!contentId || contentId < 1) return JSON.parse('{"error": "Invalid content ID."}')
        if (!content) return JSON.parse('{"error": "A content is mandatory."}')

        return apiClient.put(`/contents/${contentId}`, {content})
    },

    /**
     * Deletes a content (its box links must be deleted first)
     * Route: DELETE /api/contents/:id
     *
     * @param contentId Integer (must be 1 or more)
     * @returns JSON
     */
    deleteContent(contentId) {
        if (!contentId || contentId < 1) return JSON.parse('{"error": "Invalid content ID."}')

        return apiClient.delete(`/contents/${contentId}`)
    },

    /*******************************************************************************************************************
     * Boxes contain contents (links between a box and a content)
     ******************************************************************************************************************/
    /**
     * Returns the list of all links between boxes and contents
     * Route: GET /api/boxes_contain_contents
     *
     * @param column Enum ("id", "box_id", "content_id"), optional, needs a filter
     * @param filter String, optional, needs a column
     * @param limit Integer, optional (1 or more)
     * @returns JSON
     */
    getBoxContents(column, filter, limit) {
        const params = {}
        if (column && filter) { params.column = column; params.filter = filter }
        if (limit && limit > 0) params.limit = limit

        return apiClient.get('/boxes_contain_contents', {params})
    },

    /**
     * Puts a content into a box
     * Route: POST /api/boxes_contain_contents
     *
     * @param boxId Integer (must be 1 or more)
     * @param contentId Integer (must be 1 or more)
     * @returns JSON
     */
    addContentToBox(boxId, contentId) {
        if (!boxId || boxId < 1) return JSON.parse('{"error": "Invalid box ID."}')
        if (!contentId || contentId < 1) return JSON.parse('{"error": "Invalid content ID."}')

        return apiClient.post('/boxes_contain_contents', {box_id: boxId, content_id: contentId})
    },

    /**
     * Removes a content from a box, from the ID of the link (not the content ID)
     * Route: DELETE /api/boxes_contain_contents/:id
     *
     * @param linkId Integer representing the ID of the link (must be 1 or more)
     * @returns JSON
     */
    removeContentFromBox(linkId) {
        if (!linkId || linkId < 1) return JSON.parse('{"error": "Invalid link ID."}')

        return apiClient.delete(`/boxes_contain_contents/${linkId}`)
    },

    /*******************************************************************************************************************
     * Users
     ******************************************************************************************************************/
    /**
     * Returns the list of all users (without passwords)
     * Route: GET /api/users
     *
     * @param column Enum ("id", "name", "email", "is_admin"), optional, needs a filter
     * @param filter String, optional, needs a column
     * @param limit Integer, optional (1 or more)
     * @returns JSON
     */
    getUsers(column, filter, limit) {
        const params = {}
        if (column && filter) { params.column = column; params.filter = filter }
        if (limit && limit > 0) params.limit = limit

        return apiClient.get('/users', {params})
    },

    /**
     * Returns a user (without password)
     * Route: GET /api/users/:id
     *
     * @param userId Integer (must be 1 or more)
     * @returns JSON
     */
    getUser(userId) {
        if (!userId || userId < 1) return JSON.parse('{"error": "Invalid user ID."}')

        return apiClient.get(`/users/${userId}`)
    },

    /**
     * Creates a user
     * Route: POST /api/users
     *
     * @param name String (25 characters max, unique)
     * @param email String (320 characters max, unique)
     * @param password String (60 characters max)
     * @param isAdmin Boolean
     * @returns JSON
     */
    createUser(name, email, password, isAdmin = false) {
        if (!name || !email || !password) return JSON.parse('{"error": "Name, email and password are mandatory."}')

        return apiClient.post('/users', {name, email, password, is_admin: isAdmin})
    },

    /**
     * Updates a user (the password is mandatory and is hashed again)
     * Route: PUT /api/users/:id
     *
     * @param userId Integer (must be 1 or more)
     * @param name String (25 characters max, unique)
     * @param email String (320 characters max, unique)
     * @param password String (60 characters max)
     * @param isAdmin Boolean
     * @returns JSON
     */
    updateUser(userId, name, email, password, isAdmin = false) {
        if (!userId || userId < 1) return JSON.parse('{"error": "Invalid user ID."}')
        if (!name || !email || !password) return JSON.parse('{"error": "Name, email and password are mandatory."}')

        return apiClient.put(`/users/${userId}`, {name, email, password, is_admin: isAdmin})
    },

    /**
     * Deletes a user (its calendars must be deleted first)
     * Route: DELETE /api/users/:id
     *
     * @param userId Integer (must be 1 or more)
     * @returns JSON
     */
    deleteUser(userId) {
        if (!userId || userId < 1) return JSON.parse('{"error": "Invalid user ID."}')

        return apiClient.delete(`/users/${userId}`)
    }
}
