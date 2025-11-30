// DatabaseService.js - A service to handle database operations for assignments and submissions
import { assignments as initialAssignments, studentAccounts } from '../data/demoData';

const API_URL = 'http://localhost:5000/api';

// Helper to get all students (demo + stored)
const getAllStudents = () => {
  // For now, we'll still use the demo data + local storage for students as the backend user auth isn't fully set up yet
  // In a full implementation, this would fetch from /api/students
  const storedUsers = localStorage.getItem('educational_platform_users');
  const storedStudents = storedUsers ? JSON.parse(storedUsers).filter(user => user.role === 'student') : [];
  return [...studentAccounts, ...storedStudents];
};

// Event listeners for database changes
const listeners = {
  assignments: [],
  submissions: []
};

// Subscribe to database changes
const subscribe = (entity, callback) => {
  listeners[entity].push(callback);
  return () => {
    listeners[entity] = listeners[entity].filter(cb => cb !== callback);
  };
};

// Notify all listeners about changes
const notifyListeners = (entity, data) => {
  listeners[entity].forEach(callback => callback(data));
};

// Get all assignments
const getAssignments = async () => {
  try {
    const response = await fetch(`${API_URL}/assignments`);
    if (!response.ok) throw new Error('Failed to fetch assignments');
    const assignments = await response.json();
    return assignments;
  } catch (error) {
    console.error('Error fetching assignments:', error);
    return [];
  }
};

// Get assignments for a specific student
const getStudentAssignments = async (studentId) => {
  try {
    const assignments = await getAssignments();
    return assignments.map(assignment => {
      // Create a copy of the assignment
      const assignmentCopy = { ...assignment };

      // If this student has a submission for this assignment, include it
      if (assignment.submissions && assignment.submissions[studentId]) {
        assignmentCopy.studentSubmission = assignment.submissions[studentId];
      }

      return assignmentCopy;
    });
  } catch (error) {
    console.error('Error fetching student assignments:', error);
    return [];
  }
};

// Get submissions for a teacher to review
const getTeacherSubmissions = async (assignmentId) => {
  try {
    const assignments = await getAssignments();
    const assignment = assignments.find(a => a.id === assignmentId);

    if (!assignment) {
      throw new Error(`Assignment with ID ${assignmentId} not found`);
    }

    // Return all student submissions for this assignment
    const submissions = [];
    if (assignment.submissions) {
      Object.entries(assignment.submissions).forEach(([studentId, submission]) => {
        if (submission.submitted) {
          submissions.push({
            studentId,
            ...submission
          });
        }
      });
    }

    return submissions;
  } catch (error) {
    console.error('Error fetching teacher submissions:', error);
    return [];
  }
};

// Create a new assignment
const createAssignment = async (assignment) => {
  try {
    const response = await fetch(`${API_URL}/assignments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...assignment,
        id: Date.now().toString() // Generate ID here or let DB do it, but we need it for the object
      }),
    });

    if (!response.ok) throw new Error('Failed to create assignment');

    const newAssignment = await response.json();
    notifyListeners('assignments');
    return newAssignment;
  } catch (error) {
    console.error('Error creating assignment:', error);
    throw error;
  }
};

// Submit an assignment
const submitAssignment = async (assignmentId, submission) => {
  try {
    const response = await fetch(`${API_URL}/submissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        assignmentId,
        studentId: submission.studentId,
        file: submission.file,
        submittedDate: new Date().toISOString()
      }),
    });

    if (!response.ok) throw new Error('Failed to submit assignment');

    const result = await response.json();
    notifyListeners('assignments');
    return result;
  } catch (error) {
    console.error('Error submitting assignment:', error);
    throw error;
  }
};

// Grade a submission
const gradeSubmission = async (assignmentId, studentId, grade) => {
  try {
    const response = await fetch(`${API_URL}/grade`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        assignmentId,
        studentId,
        grade
      }),
    });

    if (!response.ok) throw new Error('Failed to grade submission');

    const result = await response.json();
    notifyListeners('assignments');
    return result;
  } catch (error) {
    console.error('Error grading submission:', error);
    throw error;
  }
};

// Login
const login = async (credentials) => {
  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }

    return await response.json();
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
};

// Signup
const signup = async (userData) => {
  try {
    const response = await fetch(`${API_URL}/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Signup failed');
    }

    return await response.json();
  } catch (error) {
    console.error('Error signing up:', error);
    if (error.message === 'Failed to fetch') {
      throw new Error('Unable to connect to server. Please ensure the backend server is running on port 5000.');
    }
    throw error;
  }
};

// Get recent activity (submissions)
const getRecentActivity = async (limit = 5) => {
  try {
    const response = await fetch(`${API_URL}/activity?limit=${limit}`);
    if (!response.ok) throw new Error('Failed to fetch recent activity');
    return await response.json();
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    return [];
  }
};

// Export all functions
const DatabaseService = {
  getAssignments,
  getStudentAssignments,
  getTeacherSubmissions,
  createAssignment,
  submitAssignment,
  gradeSubmission,
  subscribe,
  getAllStudents,
  getRecentActivity,
  login,
  signup
};

export default DatabaseService;