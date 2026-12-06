const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express(); // <--- TA LINIA MUSI BYĆ TUTAJ (to definiuje 'app')

// Middleware
app.use(cors());
app.use(bodyParser.json());
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'voclang_dev_secret_change_in_prod';

function sanitizeUser(user) {
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
}

function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    jwt.verify(token, JWT_SECRET, (err, payload) => {
        if (err) return res.status(403).json({ error: 'Invalid or expired token' });
        req.userId = payload.userId;
        next();
    });
}

function requireSameUser(req, res, next) {
    const targetId = req.params.userId || req.params.id || (req.body && req.body.userId);
    if (targetId !== undefined && Number(targetId) !== req.userId) {
        return res.status(403).json({ error: 'Forbidden' });
    }
    next();
}

app.use('/images', express.static(path.join(__dirname, 'images')));
app.use('/sounds', express.static(path.join(__dirname, 'sounds')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/style.css', (req, res) => res.sendFile(path.join(__dirname, 'style.css')));
app.get('/script.js', (req, res) => res.sendFile(path.join(__dirname, 'script.js')));

// Database connection configuration
const db = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "", 
    database: "voclang",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

console.log("Successfully initialized the 'voclang' database connection pool!");

// Create hourly_logs table on startup
db.query(`CREATE TABLE IF NOT EXISTS hourly_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    log_date DATE NOT NULL,
    log_hour TINYINT NOT NULL,
    xp_gained INT DEFAULT 0,
    time_spent_seconds INT DEFAULT 0,
    UNIQUE KEY unique_user_hour (user_id, log_date, log_hour)
)`, (err) => { if (err) console.error('hourly_logs init error:', err); else console.log('hourly_logs ready.'); });

// Catch all global errors to prevent silent crashes
process.on('uncaughtException', (err) => {
    console.error('CRITICAL: Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('CRITICAL: Unhandled Rejection at:', promise, 'reason:', reason);
});

// --- REGISTER ROUTE ---
app.post('/register', async (req, res) => {
    const { nickname, email, password, language, themeColor } = req.body;
    const userLang = language || 'en';
    const finalColor = themeColor || '#00da50';
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = "INSERT INTO users (nickname, email, password, user_language, theme_color) VALUES (?, ?, ?, ?, ?)";
        db.query(sql, [nickname, email, hashedPassword, userLang, finalColor], (err, result) => {
            if (err) return res.status(500).send("Database error");
            const user = { id: result.insertId, nickname, email, xp_points: 0, learned_words: 0, hours_spent: 0, user_language: userLang, theme_color: finalColor };
            const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });
            res.json({ ...user, token });
        });
    } catch (e) { res.status(500).send("Server error"); }
}); /*
    const { nickname, email, password, language, themeColor } = req.body;
    const userLang = language || 'en';
    const finalColor = themeColor || '#00da50';
    const sql = "INSERT INTO users (nickname, email, password, user_language, theme_color) VALUES (?, ?, ?, ?, ?)";
    
    db.query(sql, [nickname, email, password, userLang, finalColor], (err, result) => {
        if (err) return res.status(500).send("Database error");

        res.json({ 
            id: result.insertId, 
            nickname: nickname, 
            email: email, 
            xp_points: 0, 
            learned_words: 0, 
            hours_spent: 0,
            user_language: userLang,
            theme_color: finalColor
        });
    });
});

*/
// --- LOGIN ROUTE ---
app.post('/login', (req, res) => {
    const { loginInfo, password } = req.body;
    const sql = "SELECT * FROM users WHERE email = ? OR nickname = ? LIMIT 1";
    db.query(sql, [loginInfo, loginInfo], async (err, results) => {
        if (err) return res.status(500).send("Server error");
        if (results.length === 0) return res.status(401).send("Invalid credentials");
        const user = results[0];
        let isMatch = false;
        if (user.password && user.password.startsWith('$2')) {
            isMatch = await bcrypt.compare(password, user.password);
        } else {
            isMatch = (password === user.password);
            if (isMatch) {
                const newHash = await bcrypt.hash(password, 10);
                db.query("UPDATE users SET password = ? WHERE id = ?", [newHash, user.id], () => {});
            }
        }
        if (!isMatch) return res.status(401).send("Invalid credentials");
        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });
        res.json({ ...sanitizeUser(user), token });
    });
}); /*
app.post('/login', (req, res) => {
    const { loginInfo, password } = req.body;
    const sql = "SELECT * FROM users WHERE (email = ? OR nickname = ?) AND password = ?";
    
    db.query(sql, [loginInfo, loginInfo, password], (err, results) => {
        if (err) return res.status(500).send("Server error");
        if (results.length > 0) {
            res.json(results[0]); 
        } else {
            res.status(401).send("Invalid credentials");
        }
    });
});

*/
// --- UPDATE THEME ROUTE ---
app.post('/update-theme', authenticateToken, requireSameUser, (req, res) => {
    const { userId, themeColor } = req.body;
    console.log("Updating theme for user:", userId, "to color:", themeColor);
    const sql = "UPDATE users SET theme_color = ? WHERE id = ?";
    
    db.query(sql, [themeColor, userId], (err) => {
        if (err) {
            console.error("Database error while updating theme:", err);
            return res.status(500).send("Error updating theme");
        }
        console.log("Successfully updated theme in database.");
        res.json({ success: true, theme_color: themeColor });
    });
});

// --- UPDATE LANGUAGE ROUTE ---
app.post('/update-language', authenticateToken, requireSameUser, (req, res) => {
    const { userId, language } = req.body;
    const sql = "UPDATE users SET user_language = ? WHERE id = ?";
    
    db.query(sql, [language, userId], (err) => {
        if (err) return res.status(500).send("Error updating language");
        res.json({ success: true, user_language: language });
    });
});


// update stats

// --- UPDATE STATS & STREAK ---
app.post('/update-stats', authenticateToken, requireSameUser, (req, res) => {
    const { userId, xpToAdd, wordsToAdd, clientDate } = req.body;
    
    // ZABEZPIECZENIE: Weryfikacja czasu klienta vs czasu serwera
    const serverDateObj = new Date();
    const clientDateObj = new Date(clientDate);
    
    // Obliczamy różnicę w godzinach
    const diffHours = Math.abs(serverDateObj - clientDateObj) / (1000 * 60 * 60);
    
    // Jeśli różnica jest większa niż 24h (próba oszustwa), wymuszamy czas serwera
    let today = clientDate;
    if (diffHours > 24) { 
        today = serverDateObj.toISOString().split('T')[0];
    }

    // 1. Zapisujemy dzisiejszą datę do nowej tabeli logów (IGNORE zablokuje błędy przy duplikatach)
    const logSql = "INSERT INTO activity_logs (user_id, activity_date, xp_gained, words_learned) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE xp_gained = xp_gained + VALUES(xp_gained), words_learned = words_learned + VALUES(words_learned)";
    
    const xpVal = Number(xpToAdd) || 0; const wordsVal = Number(wordsToAdd) || 0; db.query("INSERT INTO hourly_logs (user_id, log_date, log_hour, xp_gained) VALUES (?, CURDATE(), ?, ?) ON DUPLICATE KEY UPDATE xp_gained = xp_gained + VALUES(xp_gained)", [userId, new Date().getHours(), xpVal], () => {}); db.query(logSql, [userId, today, xpVal, wordsVal], (err) => {
        if (err) return res.status(500).send(err);

        // 2. Pobieramy i aktualizujemy dotychczasowy streak
        db.query("SELECT streak, last_activity FROM users WHERE id = ?", [userId], (err, results) => {
            if (err || results.length === 0) return res.status(500).send("Error");

            let { streak, last_activity } = results[0];
            let newStreak = streak;

            if (!last_activity) {
                newStreak = 1;
            } else {
                const currentD = new Date(today);
                const lastD = new Date(last_activity);
                
                // Normalizujemy czas do UTC, aby zapobiec przesunięciom letnim/zimowym
                const utcCurrent = Date.UTC(currentD.getFullYear(), currentD.getMonth(), currentD.getDate());
                const utcLast = Date.UTC(lastD.getFullYear(), lastD.getMonth(), lastD.getDate());
                
                const diffInDays = Math.floor((utcCurrent - utcLast) / (1000 * 60 * 60 * 24));

                if (diffInDays === 1) {
                    newStreak += 1; // Następny dzień
                } else if (diffInDays > 1) {
                    newStreak = 1; // Przerwa, reset streaka
                }
            }

            // 3. Aktualizacja użytkownika w bazie
            const sqlUpdate = `
                UPDATE users 
                SET xp_points = xp_points + ?, 
                    learned_words = learned_words + ?, 
                    streak = ?, 
                    last_activity = ? 
                WHERE id = ?`;

            const wordsToInsert = wordsToAdd || 0;

            db.query(sqlUpdate, [xpToAdd, wordsToInsert, newStreak, today, userId], (err) => {
                if (err) return res.status(500).send(err.message || "Database error");
                
                // Zwracamy zaktualizowanego użytkownika do frontendu
                db.query("SELECT * FROM users WHERE id = ?", [userId], (err, finalResults) => {
                    res.json(sanitizeUser(finalResults[0]));
                });
            });
        });
    });
});

// --- GET WEEKLY ACTIVITY ---
// --- GET WEEKLY ACTIVITY ---
app.get('/weekly-activity/:userId', authenticateToken, requireSameUser, (req, res) => {
    const { userId } = req.params;
    const { startDate, endDate } = req.query; 

    // Używamy DATE_FORMAT, żeby sztywno wyciągnąć 'YYYY-MM-DD'
    const sql = `
        SELECT DATE_FORMAT(activity_date, '%Y-%m-%d') as formatted_date 
        FROM activity_logs 
        WHERE user_id = ? AND activity_date >= ? AND activity_date <= ?
    `;
    
    db.query(sql, [userId, startDate, endDate], (err, results) => {
        if (err) return res.status(500).send(err);
        
        const dates = results.map(row => row.formatted_date);
        res.json(dates);
    });
});

// --- USER TESTS API (WKLEJ TO DO server.js) ---

// 1. Stwórz nową listę
app.post('/create-list', authenticateToken, requireSameUser, (req, res) => {
    // ZMIANA: Dodajemy langFrom i langTo
    const { userId, name, langFrom, langTo } = req.body; 
    
    const checkSql = `
        SELECT wl.id, wl.status 
        FROM word_lists wl 
        LEFT JOIN user_words uw ON wl.id = uw.list_id 
        WHERE wl.user_id = ? 
        GROUP BY wl.id, wl.status 
        HAVING COUNT(uw.id) = 0 OR wl.status = 'editing'
    `;

    db.query(checkSql, [userId], (err, results) => {
        if (err) return res.status(500).send(err);
        
        if (results.length > 0) {
            return res.status(409).json({ 
                error: "You have an unfinished list.",
                listId: results[0].id 
            });
        }

        // ZMIANA: Zapisujemy języki do bazy
        const insertSql = "INSERT INTO word_lists (user_id, list_name, lang_from, lang_to, status) VALUES (?, ?, ?, ?, 'editing')";
        db.query(insertSql, [userId, name, langFrom, langTo], (err, result) => {
            if (err) return res.status(500).send(err);
            res.json({ listId: result.insertId, name: name });
        });
    });
});

// 2. Dodaj słówko
app.post('/add-word', authenticateToken, requireSameUser, async (req, res) => {
    const { listId, word, meaning, force } = req.body;
    try {
        const [ownRows] = await db.promise().query("SELECT id FROM word_lists WHERE id = ? AND user_id = ?", [listId, req.userId]);
        if (ownRows.length === 0) return res.status(403).json({ error: 'Forbidden' });
    } catch (ownErr) { return res.status(500).send(ownErr); }


    if (!force) {
        const checkSql = "SELECT * FROM user_words WHERE list_id = ? AND (word_1 = ? OR word_2 = ?)";
        db.query(checkSql, [listId, word, meaning], (err, results) => {
            if (err) return res.status(500).send(err);
            if (results.length > 0) {
                return res.status(409).json({ error: "Duplicate detected" });
            }
            insertWord();
        });
    } else {
        insertWord();
    }

    function insertWord() {
        const sql = "INSERT INTO user_words (list_id, word_1, word_2) VALUES (?, ?, ?)";
        db.query(sql, [listId, word, meaning], (err, result) => {
            if (err) return res.status(500).send(err);
            res.json({ success: true, id: result.insertId });
        });
    }
});

// 3. Pobierz listy użytkownika
app.get('/user-lists/:userId', authenticateToken, requireSameUser, (req, res) => {
    const sql = `SELECT * FROM word_lists WHERE user_id = ? ORDER BY id DESC`;
    db.query(sql, [req.params.userId], (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// 3.5 Pobierz gotowe testy wbudowane (wraz z filtrowaniem)
app.get('/api/public-tests', (req, res) => {
    let sql = "SELECT * FROM public_word_lists WHERE 1=1";
    const params = [];

    if (req.query.level && req.query.level !== 'all') {
        sql += " AND level = ?";
        params.push(req.query.level);
    }
    if (req.query.type && req.query.type !== 'all') {
        sql += " AND word_type = ?";
        params.push(req.query.type);
    }
    if (req.query.lang && req.query.lang !== 'all') {
        sql += " AND lang_from = ?";
        params.push(req.query.lang);
    }
    if (req.query.search && req.query.search.trim() !== '') {
        sql += " AND list_name  LIKE ?";
        params.push('%' + req.query.search + '%');
    }

    sql += " ORDER BY id DESC";


    db.query(sql, params, (err, results) => {
        if (err) {
            console.error("Database error during public-tests:", err);
            return res.status(500).send("Database error");
        }
        res.json(results);
    });
});

// 4. Szczegóły listy (PUBLICZNE)
app.get('/public-list-details/:listId', (req, res) => {
    const listSql = "SELECT * FROM public_word_lists WHERE id = ?";
    const wordsSql = "SELECT * FROM public_words WHERE list_id = ?";
    
    db.query(listSql, [req.params.listId], (err, listResult) => {
        if (err) return res.status(500).send(err);
        if (listResult.length === 0) return res.status(404).send("List not found");

        db.query(wordsSql, [req.params.listId], (err, wordsResult) => {
            if (err) return res.status(500).send(err);
            res.json({ list: listResult[0], words: wordsResult });
        });
    });
});

// 4.5 Szczegóły listy (UŻYTKOWNIKA)
app.get('/user-list-details/:listId', authenticateToken, requireSameUser, (req, res) => {
    const listSql = "SELECT * FROM word_lists WHERE id = ? AND user_id = ?";
    const wordsSql = "SELECT * FROM user_words WHERE list_id = ?";
    
    db.query(listSql, [req.params.listId, req.userId], (err, listResult) => {
        if (err) return res.status(500).send(err);
        if (listResult.length === 0) return res.status(404).send("List not found");

        db.query(wordsSql, [req.params.listId], (err, wordsResult) => {
            if (err) return res.status(500).send(err);
            res.json({ list: listResult[0], words: wordsResult });
        });
    });
});

// 5. Aktualizacja (Zakończ lub zmień nazwę)
app.post('/update-list', authenticateToken, requireSameUser, (req, res) => {
    const { listId, status, name } = req.body;
    let sql = "UPDATE word_lists SET ";
    let params = [];
    
    if (status) { sql += "status = ?, "; params.push(status); }
    if (name) { sql += "list_name = ?, "; params.push(name); }
    
    sql = sql.slice(0, -2) + " WHERE id = ? AND user_id = ?"; params.push(listId, req.userId);


    db.query(sql, params, (err) => {
        if (err) return res.status(500).send(err);
        res.json({ success: true });
    });
});

// 6. Usuń listę
app.delete('/delete-list/:listId', authenticateToken, requireSameUser, (req, res) => {
    const sql = "DELETE FROM word_lists WHERE id = ? AND user_id = ?"; db.query(sql, [req.params.listId, req.userId], (err) => {

        if (err) return res.status(500).send(err);
        res.json({ success: true });
    });
});

// 7. Usuń słówko
app.delete('/delete-word/:wordId', authenticateToken, requireSameUser, (req, res) => {
    const sql = "DELETE uw FROM user_words uw JOIN word_lists wl ON uw.list_id = wl.id WHERE uw.id = ? AND wl.user_id = ?"; db.query(sql, [req.params.wordId, req.userId], (err) => {

        if (err) return res.status(500).send(err);
        res.json({ success: true });
    });
});

// --- HISTORIA TESTÓW ---

// 1. Dodaj (lub odśwież) test w historii
app.post('/add-recent', authenticateToken, requireSameUser, (req, res) => {
    // ZMIANA: odbieramy langFrom i langTo
    const { userId, type, testId, name, langFrom, langTo } = req.body;

    const sql = `
        INSERT INTO test_history (user_id, test_type, test_reference_id, test_name, lang_from, lang_to) 
        VALUES (?, ?, ?, ?, ?, ?) 
        ON DUPLICATE KEY UPDATE 
            last_played = CURRENT_TIMESTAMP, 
            test_name = VALUES(test_name),
            lang_from = VALUES(lang_from),
            lang_to = VALUES(lang_to)
    `;

    // ZMIANA: przekazujemy języki do zapytania (domyślnie pl i en)
    db.query(sql, [userId, type, testId, name, langFrom || 'pl', langTo || 'en'], (err) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error updating history");
        }
        res.json({ success: true });
    });
});

app.get('/recent-tests/:userId', authenticateToken, requireSameUser, (req, res) => {
    const sql = `
        SELECT h.*, 
               CASE WHEN h.test_type = 'builtin' THEN pl.level ELSE l.level END as level,
               CASE WHEN h.test_type = 'builtin' THEN pl.word_type ELSE l.word_type END as word_type
        FROM test_history h
        LEFT JOIN word_lists l ON h.test_type = 'custom' AND h.test_reference_id = l.id
        LEFT JOIN public_word_lists pl ON h.test_type = 'builtin' AND h.test_reference_id = pl.id
        WHERE h.user_id = ? 
        ORDER BY h.last_played DESC 
        LIMIT 20
    `;
    db.query(sql, [req.params.userId], (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});


// --- PROFILE MANAGEMENT ---

// 1. Aktualizacja profilu
app.post('/update-profile', authenticateToken, requireSameUser, async (req, res) => {
    const { userId, nickname, email, password } = req.body;
    
    let sql = "UPDATE users SET nickname = ?, email = ? ";
    let params = [nickname, email];

    if (password && password.trim() !== "") {
        sql += ", password = ? ";
        params.push(await bcrypt.hash(password, 10));
    }
    
    sql += " WHERE id = ?";
    params.push(userId);

    db.query(sql, params, (err) => {
        if (err) return res.status(500).send("Nickname or Email already taken or DB error");
        
        // Pobierz zaktualizowanego usera, żeby odesłać do frontend
        db.query("SELECT * FROM users WHERE id = ?", [userId], (err, results) => {
            if (err) return res.status(500).send(err);
            res.json(sanitizeUser(results[0]));
        });
    });
});

// 2. Usuwanie konta
app.delete('/delete-account/:id', authenticateToken, requireSameUser, (req, res) => {
    // Dzięki ON DELETE CASCADE w bazie, usunięcie usera usunie też jego listy, historię itp.
    const sql = "DELETE FROM users WHERE id = ?";
    db.query(sql, [req.params.id], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ success: true });
    });
});

// --- UPDATE LEARNING TIME ---
app.post('/update-time', authenticateToken, requireSameUser, (req, res) => {
    const { userId, timeToAdd, clientDate } = req.body; 

    // 1. Aktualizacja całkowitego czasu użytkownika
    db.query("UPDATE users SET total_time_seconds = total_time_seconds + ? WHERE id = ?", [timeToAdd, userId], (err) => {
        if (err) return res.status(500).send(err);
        
        // 2. Aktualizacja (lub dodanie) czasu na dany dzień w logach
        // Dzięki "ON DUPLICATE KEY UPDATE" czas będzie się dodawał (sumował) dla obecnego dnia
        const logSql = `
            INSERT INTO activity_logs (user_id, activity_date, time_spent_seconds) 
            VALUES (?, ?, ?) 
            ON DUPLICATE KEY UPDATE time_spent_seconds = time_spent_seconds + ?
        `;
        
        db.query(logSql, [userId, clientDate, timeToAdd, timeToAdd], (err) => {
            if (err) return res.status(500).send(err);

            // Log time to hourly_logs
            const sHour = new Date().getHours();
            db.query(`INSERT INTO hourly_logs (user_id, log_date, log_hour, time_spent_seconds) VALUES (?, CURDATE(), ?, ?) ON DUPLICATE KEY UPDATE time_spent_seconds = time_spent_seconds + ?`,
                [userId, sHour, timeToAdd, timeToAdd], () => {});

            // Zwracamy zaktualizowanego usera, by na bieżąco odświeżyć frontend
            db.query("SELECT * FROM users WHERE id = ?", [userId], (err, results) => {
                res.json(sanitizeUser(results[0]));
            });
        });
    });
});

app.post('/submit-test-result', authenticateToken, requireSameUser, async (req, res) => {
    const { userId, testType, testId, flawlessWords, failedWords, testFlawless, isFullTest } = req.body;
    try {
        const pool = db.promise();
        
        for (const w of failedWords) {
            await pool.query(
                `INSERT INTO user_word_streaks (user_id, word_string, streak) VALUES (?, ?, 0) ON DUPLICATE KEY UPDATE streak = IF(streak >= 3, streak, 0)`,
                [userId, w]
            );
        }

        for (const w of flawlessWords) {
            const [rows] = await pool.query(
                `SELECT streak, is_learned FROM user_word_streaks WHERE user_id = ? AND word_string = ?`,
                [userId, w]
            );
            
            let newStreak = 1;
            let newlyLearned = false;

            if (rows.length > 0) {
                newStreak = Math.min(rows[0].streak + 1, 3);
                if (newStreak === 3 && rows[0].is_learned === 0) newlyLearned = true;
            }

            await pool.query(
                `INSERT INTO user_word_streaks (user_id, word_string, streak, is_learned) 
                 VALUES (?, ?, ?, ?) 
                 ON DUPLICATE KEY UPDATE streak = ?, is_learned = is_learned OR ?`,
                [userId, w, newStreak, newStreak === 3, newStreak, newlyLearned]
            );

            if (newlyLearned) {
                await pool.query(`UPDATE users SET learned_words = learned_words + 1 WHERE id = ?`, [userId]);
                await pool.query(`INSERT INTO activity_logs (user_id, activity_date, words_learned) VALUES (?, CURDATE(), 1) ON DUPLICATE KEY UPDATE words_learned = words_learned + 1`, [userId]);
            }
        }

        if (isFullTest) {
            if (testFlawless) {
                await pool.query(
                    `INSERT INTO user_test_streaks (user_id, test_type, test_id, streak)
                     VALUES (?, ?, ?, 1) ON DUPLICATE KEY UPDATE streak = LEAST(streak + 1, 3)`,
                    [userId, testType, testId]
                );
            } else {
                await pool.query(
                    `INSERT INTO user_test_streaks (user_id, test_type, test_id, streak)
                     VALUES (?, ?, ?, 0) ON DUPLICATE KEY UPDATE streak = IF(streak >= 3, streak, 0)`,
                    [userId, testType, testId]
                );
            }
        }

        const [userRows] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
        res.json({ success: true, user: sanitizeUser(userRows[0]) });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

app.get('/mastery/:userId', authenticateToken, requireSameUser, async (req, res) => {
    try {
        const pool = db.promise();
        const [words] = await pool.query(`SELECT word_string, streak FROM user_word_streaks WHERE user_id = ?`, [req.params.userId]);
        const [tests] = await pool.query(`SELECT test_type, test_id, streak FROM user_test_streaks WHERE user_id = ?`, [req.params.userId]);
        res.json({ words, tests });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

// --- STATISTICS (variable days) ---
app.get('/user-statistics/:userId', authenticateToken, requireSameUser, async (req, res) => {
    try {
        const userId = req.params.userId;
        const days = Math.min(Math.max(parseInt(req.query.days) || 30, 1), 365);
        const sql = `
            SELECT DATE_FORMAT(activity_date, '%Y-%m-%d') as date, 
                   time_spent_seconds as time_spent, 
                   xp_gained as xp, 
                   words_learned as words 
            FROM activity_logs 
            WHERE user_id = ? 
              AND activity_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY) 
            ORDER BY activity_date ASC
        `;
        db.query(sql, [userId, days], (err, results) => {
            if (err) return res.status(500).send(err);
            res.json(results);
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

// --- HOURLY STATISTICS ---
app.get('/user-statistics-hourly/:userId', authenticateToken, requireSameUser, async (req, res) => {
    try {
        const userId = req.params.userId;
        const [rows] = await db.promise().query(`
            SELECT log_hour as hour, xp_gained as xp, time_spent_seconds as time_spent
            FROM hourly_logs
            WHERE user_id = ? AND log_date = CURDATE()
            ORDER BY log_hour ASC
        `, [userId]);
        res.json(rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

// --- LEADERBOARDS ---
app.get('/api/leaderboard/global', async (req, res) => {
    try {
        const offset = parseInt(req.query.offset) || 0;
        const type = req.query.type || 'xp';
        
        let orderBy = 'xp_points';
        if (type === 'time') orderBy = 'total_time_seconds';
        else if (type === 'streak') orderBy = 'streak';
        else if (type === 'learned_words') orderBy = 'learned_words';
        else if (type === 'achievements') orderBy = 'xp_points'; // Mock for now if no achievements column exists

        const pool = db.promise();
        const [users] = await pool.query(
            `SELECT id, nickname as username, xp_points, total_time_seconds, streak, learned_words FROM users ORDER BY ${orderBy} DESC LIMIT 20 OFFSET ?`,
            [offset]
        );
        res.json(users);
    } catch (e) {
        console.error("Leaderboard Error:", e);
        res.status(500).json({ error: e.message });
    }
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
