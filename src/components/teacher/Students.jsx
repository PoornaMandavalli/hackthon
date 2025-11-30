import React from 'react';
import { studentAccounts } from '../../data/demoData';
import '../../styles/TeacherComponents.css';

const Students = ({ onViewProfile }) => {
  // Get students from local storage
  const getStoredStudents = () => {
    const storedUsers = localStorage.getItem('educational_platform_users');
    return storedUsers ? JSON.parse(storedUsers).filter(user => user.role === 'student') : [];
  };

  // Combine demo students and stored students
  const allStudents = [...studentAccounts, ...getStoredStudents()];

  return (
    <div className="students-container">
      <div className="section-header">
        <h2>Students</h2>
      </div>

      <div className="students-list">
        {allStudents.map((student, index) => (
          <div key={student.id || `student-${index}`} className="student-card">
            <div className="student-avatar">
              <div className="avatar-placeholder">{student.name ? student.name.charAt(0) : 'S'}</div>
            </div>
            <div className="student-info">
              <div className="student-name">{student.name}</div>
              <div className="student-email">{student.email}</div>
              <div className="student-id">ID: {student.id}</div>
            </div>
            <div className="student-actions">
              <button
                className="view-profile-btn"
                onClick={() => onViewProfile && onViewProfile(student)}
              >
                View Profile
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Students;