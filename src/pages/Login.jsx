import React, { useState } from 'react';
import { teacherAccount, studentAccounts, adminAccount } from '../data/demoData';
import '../styles/Login.css';
import DatabaseService from '../services/DatabaseService';

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(''); // New state for name
  const [role, setRole] = useState('student');
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [userCaptchaInput, setUserCaptchaInput] = useState('');

  // Generate a random alphanumeric captcha code
  const generateCaptcha = () => {
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    setCaptchaCode(code);
    setUserCaptchaInput('');
  };

  // Generate captcha on mount
  React.useEffect(() => {
    generateCaptcha();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate Captcha
    if (userCaptchaInput !== captchaCode) {
      setError('Incorrect captcha. Please try again.');
      generateCaptcha(); // Regenerate on failure
      return;
    }

    try {
      if (isLogin) {
        // Login logic
        let userFound = null;

        // Check hardcoded demo accounts first
        if (role === 'teacher' && email === teacherAccount.email && password === teacherAccount.password) {
          userFound = teacherAccount;
        } else if (role === 'admin' && email === adminAccount.email && password === adminAccount.password) {
          userFound = adminAccount;
        } else if (role === 'student' && studentAccounts.some(s => s.email === email && s.password === password)) {
          userFound = studentAccounts.find(s => s.email === email && s.password === password);
        }

        // If not found in demo accounts, check backend
        if (!userFound) {
          try {
            userFound = await DatabaseService.login({ email, password, role });
          } catch (err) {
            // Ignore error here, will show invalid credentials below if userFound is still null
          }
        }

        if (userFound) {
          onLogin({ ...userFound });
          localStorage.setItem('user', JSON.stringify(userFound));
        } else {
          setError(`Invalid ${role} credentials`);
        }

      } else {
        // Sign Up Logic
        if (!name || !email || !password) {
          setError('Please fill in all fields');
          return;
        }

        const newUser = {
          id: `user_${Date.now()}`,
          name,
          email,
          password,
          role
        };

        try {
          // Register via backend
          const registeredUser = await DatabaseService.signup(newUser);

          // Auto login
          onLogin({ ...registeredUser });
          localStorage.setItem('user', JSON.stringify(registeredUser));
        } catch (err) {
          setError(err.message);
        }
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred. Please try again.');
    }
  };

  const handleDemoAccount = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setRole(account.role);
    setIsLogin(true); // Switch to login mode when clicking demo account
  };

  return (
    <div className="login-container">
      <div className="login-split-screen">
        {/* Left Panel - Branding & Visuals */}
        <div className="login-left-panel">
          <div className="brand-content">
            <h1>Educational Platform</h1>
            <p>Empowering students and teachers with modern learning tools.</p>
          </div>
          <div className="decorative-circle"></div>
          <div className="decorative-circle-small"></div>
        </div>

        {/* Right Panel - Form */}
        <div className="login-right-panel">
          <div className="login-form-wrapper">
            <div className="form-header">
              <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
              <p>{isLogin ? 'Please enter your details to sign in.' : 'Join us to start your learning journey.'}</p>
            </div>

            <div className="login-tabs">
              <button
                className={`login-tab ${isLogin ? 'active' : ''}`}
                onClick={() => setIsLogin(true)}
              >
                Login
              </button>
              <button
                className={`login-tab ${!isLogin ? 'active' : ''}`}
                onClick={() => setIsLogin(false)}
              >
                Sign Up
              </button>
            </div>

            <form className="login-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label>I am a...</label>
                <div className="role-selector">
                  <button
                    type="button"
                    className={`role-btn ${role === 'student' ? 'active' : ''}`}
                    onClick={() => setRole('student')}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    className={`role-btn ${role === 'teacher' ? 'active' : ''}`}
                    onClick={() => setRole('teacher')}
                  >
                    Teacher
                  </button>
                  <button
                    type="button"
                    className={`role-btn ${role === 'admin' ? 'active' : ''}`}
                    onClick={() => setRole('admin')}
                  >
                    Admin
                  </button>
                </div>
              </div>

              {!isLogin && (
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="form-control"
                    placeholder="Enter your full name"
                    required={!isLogin}
                  />
                </div>
              )}

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control"
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-control"
                  placeholder="Enter your password"
                  required
                />
              </div>

              <div className="form-group">
                <label>Security Check</label>
                <div className="captcha-container">
                  <div className="captcha-display" onClick={generateCaptcha} title="Click to refresh">
                    {captchaCode}
                  </div>
                  <button type="button" className="captcha-refresh" onClick={generateCaptcha}>
                    ↻
                  </button>
                  <input
                    type="text"
                    value={userCaptchaInput}
                    onChange={(e) => setUserCaptchaInput(e.target.value)}
                    className="form-control captcha-input"
                    placeholder="Enter code"
                    required
                  />
                </div>
              </div>

              {error && <div className="error-message">{error}</div>}

              <button type="submit" className="login-button">
                {isLogin ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <div className="demo-accounts-section">
              <p className="demo-label">Demo Accounts (Click to fill)</p>
              <div className="demo-chips">
                <span className="demo-chip teacher" onClick={() => handleDemoAccount(teacherAccount)}>Teacher</span>
                <span className="demo-chip admin" onClick={() => handleDemoAccount(adminAccount)}>Admin</span>
                {studentAccounts.map((student) => (
                  <span
                    key={student.id}
                    className="demo-chip student"
                    onClick={() => handleDemoAccount(student)}
                  >
                    {student.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;