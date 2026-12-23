
// StAuth10244: I BIdhyanshu Poudel,000933144 certify that this material is my original work. No other person's work has been used without due acknowledgement. I have not made my work available to anyone else
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(
    path.join(__dirname, 'jobtrack.db'),
    (err) => {
        if (err) {
            console.error('Database connection failed:', err.message);
        } else {
            console.log('Connected to JobTrack SQLite database.');
        }
    }
);

db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS job_applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            companyName TEXT NOT NULL,
            jobTitle TEXT NOT NULL,
            location TEXT NOT NULL,
            dateApplied TEXT NOT NULL,
            status TEXT NOT NULL
        )
    `, (err) => {
        if (err) {
            console.error('Table creation failed:', err.message);
        } else {
            console.log('Job applications table is ready.');
        }
    });
});

module.exports = db;