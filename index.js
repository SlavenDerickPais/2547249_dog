

const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect(err => {
    if (err) {
        console.error('Error connecting to the database: ' + err.stack);
        return;
    }
    console.log('Connected to MySQL as id ' + db.threadId);
});


app.get('/movies', (req, res) => {
    const sql = 'SELECT * FROM movies';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching movies: ' + err.stack);
            return res.status(500).send('Error fetching movies');
        }
        res.json(results);
    });
});


app.post('/movies', (req, res) => {
    const { title, director, genre, release_year, rating } = req.body;
    if (!title || !director || !genre) {
        return res.status(400).send('Title, director, and genre are required.');
    }
    const sql = 'INSERT INTO movies (title, director, genre, release_year, rating) VALUES (?, ?, ?, ?, ?)';
    db.query(sql, [title, director, genre, release_year, rating], (err, result) => {
        if (err) {
            console.error('Error adding new movie: ' + err.stack);
            return res.status(500).send('Error adding new movie');
        }
        res.status(201).json({ id: result.insertId, ...req.body });
    });
});


app.put('/movies/:id', (req, res) => {
    const { id } = req.params;
    const { title, director, genre, release_year, rating } = req.body;
    if (!title || !director || !genre) {
        return res.status(400).send('Title, director, and genre are required.');
    }
    const sql = 'UPDATE movies SET title = ?, director = ?, genre = ?, release_year = ?, rating = ? WHERE id = ?';
    db.query(sql, [title, director, genre, release_year, rating, id], (err, result) => {
        if (err) {
            console.error('Error updating movie: ' + err.stack);
            return res.status(500).send('Error updating movie');
        }
        if (result.affectedRows === 0) {
            return res.status(404).send('Movie not found.');
        }
        res.status(200).send('Movie updated successfully.');
    });
});


app.delete('/movies/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM movies WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Error deleting movie: ' + err.stack);
            return res.status(500).send('Error deleting movie');
        }
        if (result.affectedRows === 0) {
            return res.status(404).send('Movie not found.');
        }
        res.status(200).send('Movie deleted successfully.');
    });
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
