/***********************************************************************************************************************
 * Program name :           calendarStore.js
 * Description :            Pinia store of the calendars: calendars, boxes, contents and their links
 * Author :                 Gatien Clerc
 * Creation date :          22.12.2026
 * Modified by :            -
 * Modification date :      -
 * Version :                0.1
 *----------------------------------------------------------------------------------------------------------------------
 * NOTES (22.12.2026) :
 *  - Adapted from the movie store (same style: one action per use, *_loading flags), now based on CalendarService.
 *  - The service returns {error: "..."} (not a promise) when a parameter is invalid: run() turns it into an exception.
 *  - After every change on a box or on a content link, the current calendar is read again so that the screen always
 *    shows the boxes as they are in the database.
 *  - Users are not handled here yet.
 **********************************************************************************************************************/
import { defineStore } from 'pinia'
import CalendarService from '@/services/CalendarService'

/**
 * Waits for a service call and throws if the service refused the parameters
 * @param request a promise from CalendarService, or an {error} object
 * @returns {Promise<*>} the axios response
 */
async function run(request) {
    const response = await request
    if (response && response.error) throw new Error(response.error)
    return response
}

export const useCalendarStore = defineStore('calendars', {
    state: () => ({
        calendars: [],              // all the calendars (each one with its boxes)
        calendars_loading: false,

        calendar: null,             // the calendar being displayed: {id, name, link, user_id, boxes: [...]}
        calendar_loading: false,

        contents: [],               // all the contents that can be put into a box
        contents_loading: false,

        error: null                 // message of the last error, null if everything went well
    }),

    getters: {
        /**
         * The boxes of the current calendar, sorted by day: [{id, title, day, calendar_id,
         * contents: [{id, content, link_id}]}]
         */
        boxes: (state) => state.calendar?.boxes ?? [],

        /**
         * The box of a given day in the current calendar, or undefined
         */
        boxOfDay: (state) => (day) => state.calendar?.boxes.find((box) => box.day === day)
    },

    actions: {
        /*******************************************************************************************************************
         * Calendars
         ******************************************************************************************************************/
        /**
         * fetchCalendars get all the calendars with their boxes
         * @returns {Promise<void>}
         */
        async fetchCalendars() {
            this.calendars_loading = true
            this.error = null

            try {
                const response = await run(CalendarService.getCalendars())
                this.calendars = response.data
            } catch (error) {
                console.error('Erreur calendriers:', error)
                this.error = error.response?.data?.error || error.message
                this.calendars = []
            } finally {
                this.calendars_loading = false
            }
        },

        /**
         * fetchCalendar get a calendar with its boxes and their contents
         * @param id the id of the calendar
         * @returns {Promise<void>}
         */
        async fetchCalendar(id) {
            this.calendar_loading = true
            this.error = null

            try {
                const response = await run(CalendarService.getCalendar(id))
                this.calendar = response.data
            } catch (error) {
                console.error('Erreur calendrier:', error)
                this.error = error.response?.data?.error || error.message
                this.calendar = null
            } finally {
                this.calendar_loading = false
            }
        },

        /**
         * createCalendar create a calendar, then refresh the list
         * @param name the name of the calendar (unique)
         * @param link the link of the calendar
         * @param userId the id of the owner
         * @returns {Promise<boolean>} true if the calendar was created
         */
        async createCalendar(name, link, userId) {
            this.error = null

            try {
                await run(CalendarService.createCalendar(name, link, userId))
                await this.fetchCalendars()
                return true
            } catch (error) {
                this.error = error.response?.data?.error || error.message
                return false
            }
        },

        /**
         * updateCalendar update a calendar, then refresh the list
         * @returns {Promise<boolean>} true if the calendar was updated
         */
        async updateCalendar(id, name, link, userId) {
            this.error = null

            try {
                await run(CalendarService.updateCalendar(id, name, link, userId))
                await this.fetchCalendars()
                return true
            } catch (error) {
                this.error = error.response?.data?.error || error.message
                return false
            }
        },

        /**
         * deleteCalendar delete a calendar (it must not have boxes anymore), then refresh the list
         * @returns {Promise<boolean>} true if the calendar was deleted
         */
        async deleteCalendar(id) {
            this.error = null

            try {
                await run(CalendarService.deleteCalendar(id))
                if (this.calendar?.id === id) this.calendar = null
                await this.fetchCalendars()
                return true
            } catch (error) {
                this.error = error.response?.data?.error || error.message
                return false
            }
        },

        /*******************************************************************************************************************
         * Boxes
         ******************************************************************************************************************/
        /**
         * createBox create a box in a calendar, then refresh the current calendar
         * @param title the title of the box (unique)
         * @param day the day of the box (1 to 31)
         * @param calendarId the id of the calendar
         * @returns {Promise<boolean>} true if the box was created
         */
        async createBox(title, day, calendarId) {
            this.error = null

            try {
                await run(CalendarService.createBox(title, day, calendarId))
                await this.refreshCalendar()
                return true
            } catch (error) {
                this.error = error.response?.data?.error || error.message
                return false
            }
        },

        /**
         * updateBox update a box, then refresh the current calendar
         * @returns {Promise<boolean>} true if the box was updated
         */
        async updateBox(id, title, day, calendarId) {
            this.error = null

            try {
                await run(CalendarService.updateBox(id, title, day, calendarId))
                await this.refreshCalendar()
                return true
            } catch (error) {
                this.error = error.response?.data?.error || error.message
                return false
            }
        },

        /**
         * deleteBox delete a box (its contents must be removed first), then refresh the current calendar
         * @returns {Promise<boolean>} true if the box was deleted
         */
        async deleteBox(id) {
            this.error = null

            try {
                await run(CalendarService.deleteBox(id))
                await this.refreshCalendar()
                return true
            } catch (error) {
                this.error = error.response?.data?.error || error.message
                return false
            }
        },

        /*******************************************************************************************************************
         * Contents
         ******************************************************************************************************************/
        /**
         * fetchContents get all the contents
         * @returns {Promise<void>}
         */
        async fetchContents() {
            this.contents_loading = true
            this.error = null

            try {
                const response = await run(CalendarService.getContents())
                this.contents = response.data
            } catch (error) {
                console.error('Erreur contenus:', error)
                this.error = error.response?.data?.error || error.message
                this.contents = []
            } finally {
                this.contents_loading = false
            }
        },

        /**
         * createContent create a content, then refresh the contents
         * @param content the text of the content (unique)
         * @returns {Promise<boolean>} true if the content was created
         */
        async createContent(content) {
            this.error = null

            try {
                await run(CalendarService.createContent(content))
                await this.fetchContents()
                return true
            } catch (error) {
                this.error = error.response?.data?.error || error.message
                return false
            }
        },

        /**
         * updateContent update a content, then refresh the contents and the current calendar
         * @returns {Promise<boolean>} true if the content was updated
         */
        async updateContent(id, content) {
            this.error = null

            try {
                await run(CalendarService.updateContent(id, content))
                await this.fetchContents()
                await this.refreshCalendar()
                return true
            } catch (error) {
                this.error = error.response?.data?.error || error.message
                return false
            }
        },

        /**
         * deleteContent delete a content (it must not be in a box anymore), then refresh the contents
         * @returns {Promise<boolean>} true if the content was deleted
         */
        async deleteContent(id) {
            this.error = null

            try {
                await run(CalendarService.deleteContent(id))
                await this.fetchContents()
                return true
            } catch (error) {
                this.error = error.response?.data?.error || error.message
                return false
            }
        },

        /*******************************************************************************************************************
         * Contents of the boxes
         ******************************************************************************************************************/
        /**
         * addContentToBox put a content into a box, then refresh the current calendar
         * @param boxId the id of the box
         * @param contentId the id of the content
         * @returns {Promise<boolean>} true if the content was added
         */
        async addContentToBox(boxId, contentId) {
            this.error = null

            try {
                await run(CalendarService.addContentToBox(boxId, contentId))
                await this.refreshCalendar()
                return true
            } catch (error) {
                this.error = error.response?.data?.error || error.message
                return false
            }
        },

        /**
         * removeContentFromBox remove a content from a box, then refresh the current calendar
         * @param linkId the link_id of the content in the box (not the id of the content)
         * @returns {Promise<boolean>} true if the content was removed
         */
        async removeContentFromBox(linkId) {
            this.error = null

            try {
                await run(CalendarService.removeContentFromBox(linkId))
                await this.refreshCalendar()
                return true
            } catch (error) {
                this.error = error.response?.data?.error || error.message
                return false
            }
        },

        /*******************************************************************************************************************
         * Tools
         ******************************************************************************************************************/
        /**
         * refreshCalendar read the current calendar again, if there is one
         * @returns {Promise<void>}
         */
        async refreshCalendar() {
            if (this.calendar) await this.fetchCalendar(this.calendar.id)
        }
    }
})