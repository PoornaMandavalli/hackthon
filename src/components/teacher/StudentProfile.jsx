import React, { useState, useEffect } from 'react';
import DatabaseService from '../../services/DatabaseService';
import FileStorageService from '../../services/FileStorageService';
import '../../styles/TeacherComponents.css';

const StudentProfile = ({ student, onBack }) => {
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        if (student) {
            const loadAssignments = async () => {
                const studentAssignments = await DatabaseService.getStudentAssignments(student.id);
                setAssignments(studentAssignments);
                setLoading(false);
            };

            loadAssignments();

            const unsubscribe = DatabaseService.subscribe('assignments', () => {
                loadAssignments();
            });

            return () => unsubscribe();
        }
    }, [student]);

    const handleGradeSubmission = async (assignmentId, grade) => {
        try {
            await DatabaseService.gradeSubmission(assignmentId, student.id, grade);
            setSuccessMessage('Grade updated successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            console.error('Error grading submission:', error);
            alert('Failed to update grade');
        }
    };

    if (!student) return <div>No student selected</div>;

    return (
        <div className="student-profile-container">
            <div className="profile-header">
                <button className="back-btn" onClick={onBack}>← Back to Students</button>
                <div className="profile-info">
                    <div className="profile-avatar">
                        {student.name ? student.name.charAt(0) : 'S'}
                    </div>
                    <div className="profile-details">
                        <h2>{student.name}</h2>
                        <p>{student.email}</p>
                        <p>ID: {student.id}</p>
                    </div>
                </div>
            </div>

            <div className="profile-content">
                <h3>Assignments & Grades</h3>
                {successMessage && <div className="success-message">{successMessage}</div>}

                {loading ? (
                    <p>Loading assignments...</p>
                ) : assignments.length > 0 ? (
                    <div className="student-assignments-list">
                        {assignments.map(assignment => {
                            const submission = assignment.studentSubmission;
                            const isSubmitted = submission && submission.submitted;

                            // Resolve file URL from storage service using Blob URL for better rendering
                            const fileUrl = isSubmitted ? (submission.fileUrl || (submission.fileId ? FileStorageService.getFileAsBlobUrl(submission.fileId) : null)) : null;

                            return (
                                <div key={assignment.id} className={`assignment-card ${isSubmitted ? 'submitted' : 'pending'}`}>
                                    <div className="assignment-info">
                                        <h4>{assignment.title}</h4>
                                        <p className="due-date">Due: {assignment.dueDate}</p>
                                        <span className={`status-badge ${isSubmitted ? 'success' : 'warning'}`}>
                                            {isSubmitted ? 'Submitted' : 'Pending'}
                                        </span>
                                    </div>

                                    {isSubmitted && (
                                        <div className="submission-details">
                                            <div className="file-info">
                                                <span>📄 {submission.fileName}</span>
                                                <button
                                                    className="view-file-btn"
                                                    onClick={() => fileUrl ? window.open(fileUrl, '_blank') : alert('File not found')}
                                                >
                                                    View File
                                                </button>
                                            </div>

                                            <div className="grading-section">
                                                <label>Grade:</label>
                                                <div className="grade-input-group">
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="100"
                                                        defaultValue={submission.grade || ''}
                                                        onBlur={(e) => handleGradeSubmission(assignment.id, e.target.value)}
                                                        placeholder="Enter grade"
                                                    />
                                                    <span className="max-grade">/ 100</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p>No assignments found for this student.</p>
                )}
            </div>
        </div>
    );
};

export default StudentProfile;
