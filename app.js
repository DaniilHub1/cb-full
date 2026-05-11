const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();

const db = new sqlite3.Database(':memory:');

db.serialize(() => {
    db.run("CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, is_admin INTEGER)");
    db.run("INSERT INTO users (username, password, is_admin) VALUES ('admin', 'secret123', 1)");
    db.run("INSERT INTO users (username, password, is_admin) VALUES ('user1', 'qwerty', 0)");
});

// Безопасный поиск
app.get('/search', (req, res) => {
    let username = req.query.username || '';

    // Валидация: только буквы и цифры
    if (!/^[a-zA-Z0-9]+$/.test(username)) {
        return res.status(400).json({ error: 'Недопустимые символы в имени' });
    }

    // Параметризованный запрос
    db.all("SELECT * FROM users WHERE username = ?", [username], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Ошибка БД' });
        res.json(rows);
    });
});

app.listen(3000, () => console.log('🛡️ ЗАЩИЩЁННЫЙ SQL сервер: http://localhost:3000'));