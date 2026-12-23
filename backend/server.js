
// StAuth10244: I BIdhyanshu Poudel,000933144 certify that this material is my original work. No other person's work has been used without due acknowledgement. I have not made my work available to anyone else
const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
// Test route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to JobTrack API'
    });
});

// Get all job applications
app.get('/api/', (req, res) => {
    db.all('SELECT * FROM job_applications', [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(200).json(rows);
    });
});

// Add a new job application
app.post('/api/', (req, res) => {
    const { companyName, jobTitle, location, dateApplied, status } = req.body;

    if (!companyName || !jobTitle || !location || !dateApplied || !status) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    const sql = `
        INSERT INTO job_applications
        (companyName, jobTitle, location, dateApplied, status)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.run(sql, [companyName, jobTitle, location, dateApplied, status], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.status(201).json({
        status: 'CREATE ENTRY SUCCESSFUL'
    });
    });
});

// Replace the entire collection
app.put('/api/', (req, res) => {
    if (!Array.isArray(req.body)) {
        return res.status(400).json({ error: 'Request body must be an array.' });
    }

    const items = req.body;

    for (const item of items) {
        if (!item.companyName || !item.jobTitle || !item.location ||
            !item.dateApplied || !item.status) {
            return res.status(400).json({ error: 'Every item must contain all required fields.' });
        }
    }

    db.serialize(() => {
        db.run('BEGIN TRANSACTION');

        db.run('DELETE FROM job_applications');

        const stmt = db.prepare(`
            INSERT INTO job_applications
            (companyName, jobTitle, location, dateApplied, status)
            VALUES (?, ?, ?, ?, ?)
        `);

        items.forEach(item => {
            stmt.run([
                item.companyName,
                item.jobTitle,
                item.location,
                item.dateApplied,
                item.status
            ]);
        });

        stmt.finalize((err) => {
            if (err) {
                return db.run('ROLLBACK', () => {
                    res.status(500).json({ error: err.message });
                });
            }

            db.run('COMMIT', (err) => {
                if (err) {
                    return db.run('ROLLBACK', () => {
                        res.status(500).json({ error: err.message });
                    });
                }

                res.status(200).json({
                    status: 'REPLACE COLLECTION SUCCESSFUL'
                });
            });
        });
    });
});

// Delete entire collection
app.delete('/api/', (req, res) => {
    db.run('DELETE FROM job_applications', (err) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.status(200).json({
            status: 'DELETE COLLECTION SUCCESSFUL'
        });
    });
});

// Get individual job application
app.get('/api/:id', (req, res) => {
    db.get('SELECT * FROM job_applications WHERE id = ?', [req.params.id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (!row) {
            return res.status(404).json({ error: 'Job application not found.' });
        }

        res.status(200).json(row);
    });
});

// Update individual job application
app.put('/api/:id', (req, res) => {
    const { companyName, jobTitle, location, dateApplied, status } = req.body;

    if (!companyName || !jobTitle || !location || !dateApplied || !status) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    db.run(`
        UPDATE job_applications
        SET companyName = ?, jobTitle = ?, location = ?, dateApplied = ?, status = ?
        WHERE id = ?
    `, [companyName, jobTitle, location, dateApplied, status, req.params.id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (this.changes === 0) {
            return res.status(404).json({ error: 'Job application not found.' });
        }

        res.status(200).json({
            status: 'UPDATE ITEM SUCCESSFUL'
        });
    });
});

// Delete individual job application
app.delete('/api/:id', (req, res) => {
    db.run('DELETE FROM job_applications WHERE id = ?', [req.params.id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (this.changes === 0) {
            return res.status(404).json({ error: 'Job application not found.' });
        }

        res.status(200).json({
            status: 'DELETE ITEM SUCCESSFUL'
        });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`JobTrack server running on http://localhost:${PORT}`);
});