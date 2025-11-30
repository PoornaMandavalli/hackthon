const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Login endpoint
app.post('/api/login', async (req, res) => {
    const { email, password, role } = req.body;
    try {
        const result = await db.query(
            'SELECT * FROM users WHERE email = $1 AND role = $2',
            [email, role]
        );

        const user = result.rows[0];

        if (user && user.password === password) { // In production, compare hashed passwords
            res.json(user);
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Signup endpoint
app.post('/api/signup', async (req, res) => {
    const { id, name, email, password, role } = req.body;
    try {
        // Check if user exists
        const checkResult = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (checkResult.rows.length > 0) {
            return res.status(400).json({ error: 'Email already exists' });
        }

        const result = await db.query(
            'INSERT INTO users (id, name, email, password, role) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [id, name, email, password, role]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all students
app.get('/api/students', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM users WHERE role = $1', ['student']);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all courses
app.get('/api/courses', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM courses');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get all assignments
app.get('/api/assignments', async (req, res) => {
    try {
        // This is a simplified query. In a real app, you'd likely join with submissions.
        const result = await db.query('SELECT * FROM assignments');
        const assignments = result.rows;

        // For each assignment, fetch submissions (this is N+1 but simple for now)
        // A better approach would be a JOIN or a separate submissions endpoint
        const assignmentsWithSubmissions = await Promise.all(assignments.map(async (assignment) => {
            const submissionsResult = await db.query('SELECT * FROM submissions WHERE assignment_id = $1', [assignment.id]);

            // Transform submissions array to object keyed by student_id to match frontend expectation
            const submissionsMap = {};
            submissionsResult.rows.forEach(sub => {
                submissionsMap[sub.student_id] = {
                    submitted: true,
                    ...sub,
                    submittedDate: sub.submitted_at
                };
            });

            return {
                ...assignment,
                submissions: submissionsMap
            };
        }));

        res.json(assignmentsWithSubmissions);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Create assignment
app.post('/api/assignments', async (req, res) => {
    const { id, title, description, courseId, dueDate } = req.body;
    try {
        const result = await db.query(
            'INSERT INTO assignments (id, title, description, course_id, due_date) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [id, title, description, courseId, dueDate]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Submit assignment
app.post('/api/submissions', async (req, res) => {
    const { assignmentId, studentId, file, submittedDate } = req.body;
    try {
        const result = await db.query(
            `INSERT INTO submissions (assignment_id, student_id, file_url, submitted_at, status) 
       VALUES ($1, $2, $3, $4, 'submitted') 
       ON CONFLICT (assignment_id, student_id) 
       DO UPDATE SET file_url = $3, submitted_at = $4, status = 'submitted'
       RETURNING *`,
            [assignmentId, studentId, file, submittedDate]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Grade submission
app.post('/api/grade', async (req, res) => {
    const { assignmentId, studentId, grade } = req.body;
    try {
        const result = await db.query(
            `UPDATE submissions 
       SET grade = $3, status = 'graded' 
       WHERE assignment_id = $1 AND student_id = $2 
       RETURNING *`,
            [assignmentId, studentId, grade]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Get recent activity
app.get('/api/activity', async (req, res) => {
    const limit = req.query.limit || 5;
    try {
        const query = `
      SELECT 
        s.submitted_at as timestamp,
        u.name as "studentName",
        a.title as "assignmentTitle",
        s.grade,
        'submission' as type
      FROM submissions s
      JOIN users u ON s.student_id = u.id
      JOIN assignments a ON s.assignment_id = a.id
      WHERE s.status IN ('submitted', 'graded')
      ORDER BY s.submitted_at DESC
      LIMIT $1
    `;
        const result = await db.query(query, [limit]);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
