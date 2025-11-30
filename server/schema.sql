-- Users Table
-- Stores all user accounts (students, teachers, admins)
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- Should be hashed in a real application
    name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'teacher', 'admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Courses Table
-- Stores course information
CREATE TABLE courses (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Course Topics Table
-- Stores topics associated with a course
CREATE TABLE course_topics (
    id SERIAL PRIMARY KEY,
    course_id VARCHAR(50) REFERENCES courses(id) ON DELETE CASCADE,
    topic_name VARCHAR(200) NOT NULL
);

-- Enrollments / Student Progress Table
-- Tracks which students are enrolled in which courses and their progress
CREATE TABLE enrollments (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
    course_id VARCHAR(50) REFERENCES courses(id) ON DELETE CASCADE,
    progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, course_id)
);

-- Assignments Table
-- Stores assignments created by teachers for courses
CREATE TABLE assignments (
    id VARCHAR(50) PRIMARY KEY,
    course_id VARCHAR(50) REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    due_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Submissions Table
-- Stores student submissions for assignments
CREATE TABLE submissions (
    id SERIAL PRIMARY KEY,
    assignment_id VARCHAR(50) REFERENCES assignments(id) ON DELETE CASCADE,
    student_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
    file_url VARCHAR(500), -- Path or URL to the submitted file
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    grade INTEGER CHECK (grade >= 0 AND grade <= 100),
    feedback TEXT,
    status VARCHAR(20) DEFAULT 'submitted', -- submitted, graded, late
    UNIQUE(assignment_id, student_id)
);

-- Quizzes Table
-- Stores quizzes for courses
CREATE TABLE quizzes (
    id VARCHAR(50) PRIMARY KEY,
    course_id VARCHAR(50) REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Questions Table
-- Stores questions for quizzes
CREATE TABLE questions (
    id VARCHAR(50) PRIMARY KEY,
    quiz_id VARCHAR(50) REFERENCES quizzes(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    correct_answer TEXT NOT NULL,
    topic VARCHAR(200), -- Links back to course topics for mistake tracking
    options JSONB -- Stores options as a JSON array e.g., ["Option A", "Option B", ...]
);

-- Quiz Results Table
-- Stores the results of students taking quizzes
CREATE TABLE quiz_results (
    id SERIAL PRIMARY KEY,
    quiz_id VARCHAR(50) REFERENCES quizzes(id) ON DELETE CASCADE,
    student_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
    score INTEGER CHECK (score >= 0 AND score <= 100),
    mistakes JSONB, -- Stores array of question IDs that were answered incorrectly
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Topic Resources Table
-- Stores remedial resources for specific topics (for when students make mistakes)
CREATE TABLE topic_resources (
    id SERIAL PRIMARY KEY,
    topic_name VARCHAR(200) NOT NULL,
    video_url VARCHAR(500),
    text_content TEXT,
    code_snippet TEXT
);
