/***********************************************************************************************************************
 * Program name :           test_data_insert.sql
 * Description :            Application principale
 * Author :                 Cédric Jankiewicz
 * Creation date :          11.02.2026
 * Modified by :            Gatien Clerc
 * Modification date :      22.12.2026
 * Version :                0.1.0
 *----------------------------------------------------------------------------------------------------------------------
 * CHANGES (22.12.2026) - adapted to create_db.sql (schema I245_Calendar) :
 *  - USE `I245_Calendar` (was `videogames_platform`).
 *  - Removed every old table of the video games project: Genres, Publishers, Games, DLCs, Games_has_Genres.
 *  - Inserts are now in the order imposed by the foreign keys: users -> calendars -> boxes -> contents ->
 *    boxes_contain_contents (before, calendars came first and its user_id was filled with a password hash).
 *  - users : the INSERT was fixed. Columns (name, email, password, is_admin), is_admin is now a real boolean (TRUE)
 *    instead of the string 'True'. The password hash of 'Test' is kept (clear password: Pa$$w0rd).
 *  - calendars : user_id is now 1, the id of the user 'Test' (it contained a hash, which broke the foreign key).
 *  - Removed the trailing commas before the next statement and the "#" comments placed after the ';' (invalid).
 *  - New sample data: the calendar 'Test' is now complete, with its 24 boxes (days 1 to 24, table boxes), 24 different
 *    contents (table contents) and one link per box (table boxes_contain_contents: box n contains content n).
 *    The ids rely on AUTO_INCREMENT starting at 1, which is the case after create_db.sql (it drops and recreates
 *    the schema).
 *  - Removed the insert into API_Users : this table does not exist in create_db.sql.
 **********************************************************************************************************************/

USE `I245_Calendar`;

-- -----------------------------------------------------
-- users
-- -----------------------------------------------------
INSERT INTO users (name, email, password, is_admin) VALUES
    ('Test', 'test@mail.com', '$2b$10$Pc1BVX67Nna29TbOlA.bGerpvqZpiMIiAlXidk6iguU5ZXPguZlgy', TRUE);  -- Pa$$w0rd

-- -----------------------------------------------------
-- calendars
-- -----------------------------------------------------
INSERT INTO calendars (name, link, user_id) VALUES
    ('Test', 'http://test', 1);

-- -----------------------------------------------------
-- boxes : the 24 boxes of the calendar (one per day, from 1 to 24)
-- -----------------------------------------------------
INSERT INTO boxes (title, day, calendar_id) VALUES
                                                ('Case 1', 1, 1),
                                                ('Case 2', 2, 1),
                                                ('Case 3', 3, 1),
                                                ('Case 4', 4, 1),
                                                ('Case 5', 5, 1),
                                                ('Case 6', 6, 1),
                                                ('Case 7', 7, 1),
                                                ('Case 8', 8, 1),
                                                ('Case 9', 9, 1),
                                                ('Case 10', 10, 1),
                                                ('Case 11', 11, 1),
                                                ('Case 12', 12, 1),
                                                ('Case 13', 13, 1),
                                                ('Case 14', 14, 1),
                                                ('Case 15', 15, 1),
                                                ('Case 16', 16, 1),
                                                ('Case 17', 17, 1),
                                                ('Case 18', 18, 1),
                                                ('Case 19', 19, 1),
                                                ('Case 20', 20, 1),
                                                ('Case 21', 21, 1),
                                                ('Case 22', 22, 1),
                                                ('Case 23', 23, 1),
                                                ('Case 24', 24, 1);

-- -----------------------------------------------------
-- contents : 24 different contents
-- -----------------------------------------------------
INSERT INTO contents (content) VALUES
                                   ('Un carré de chocolat'),
                                   ('Une blague'),
                                   ('Une petite surprise'),
                                   ('Un bonbon à la menthe'),
                                   ('Une citation du jour'),
                                   ('Un autocollant'),
                                   ('Une devinette'),
                                   ('Un marque-page'),
                                   ('Une pâte d''amande'),
                                   ('Un défi du jour'),
                                   ('Un bonhomme en pain d''épice'),
                                   ('Une recette de biscuits'),
                                   ('Un mot doux'),
                                   ('Une boule de Noël miniature'),
                                   ('Un jeu de morpion'),
                                   ('Une cuillère de chocolat chaud'),
                                   ('Un coloriage'),
                                   ('Une chanson à écouter'),
                                   ('Un sachet de thé'),
                                   ('Une idée de balade'),
                                   ('Un porte-clés'),
                                   ('Une carte postale'),
                                   ('Une étoile en papier'),
                                   ('Le grand cadeau de Noël');

-- -----------------------------------------------------
-- boxes_contain_contents : box n contains content n
-- -----------------------------------------------------
INSERT INTO boxes_contain_contents (box_id, content_id) VALUES
                                                            (1, 1),
                                                            (2, 2),
                                                            (3, 3),
                                                            (4, 4),
                                                            (5, 5),
                                                            (6, 6),
                                                            (7, 7),
                                                            (8, 8),
                                                            (9, 9),
                                                            (10, 10),
                                                            (11, 11),
                                                            (12, 12),
                                                            (13, 13),
                                                            (14, 14),
                                                            (15, 15),
                                                            (16, 16),
                                                            (17, 17),
                                                            (18, 18),
                                                            (19, 19),
                                                            (20, 20),
                                                            (21, 21),
                                                            (22, 22),
                                                            (23, 23),
                                                            (24, 24);