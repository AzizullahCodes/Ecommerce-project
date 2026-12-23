import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { addUser } from '../../../store/slices/users/usersSlice.js';
import { showError, showSuccess } from '../../../utils/sweetAlert.js';
import './signup.css';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#_-])\S{8,}$/;

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordRules, setShowPasswordRules] = useState(false);
  const [dismissedRules, setDismissedRules] = useState(false);
  const [role, setRole] = useState('user');

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const users = useSelector((state) => state.users.items);

  const passwordRules = useMemo(
    () => [
      { id: 'length', label: 'Minimum 8 characters', met: password.length >= 8 },
      { id: 'upper', label: 'One uppercase letter (A-Z)', met: /[A-Z]/.test(password) },
      { id: 'lower', label: 'One lowercase letter (a-z)', met: /[a-z]/.test(password) },
      { id: 'number', label: 'One number (0-9)', met: /\d/.test(password) },
      {
        id: 'special',
        label: 'One special character (@ $ ! % * ? & # _ -)',
        met: /[@$!%*?&#_-]/.test(password),
      },
    ],
    [password]
  );

  const metCount = passwordRules.filter((rule) => rule.met).length;
  const strength =
    metCount <= 2 ? 'weak' : metCount < passwordRules.length ? 'medium' : 'strong';
  const strengthLabel =
    strength === 'weak' ? 'Weak' : strength === 'medium' ? 'Medium' : 'Strong';

  const handlePasswordFocus = () => {
    if (!dismissedRules) {
      setShowPasswordRules(true);
    }
  };

  const handleCloseRules = () => {
    setShowPasswordRules(false);
    setDismissedRules(true);
  };

  const handleToggleRules = () => {
    if (showPasswordRules) {
      setShowPasswordRules(false);
      setDismissedRules(true);
    } else {
      setDismissedRules(false);
      setShowPasswordRules(true);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password || !role) {
      await showError('Missing details', 'Please fill all the fields');
      return;
    }

    const alreadyExists = users.some((item) => item.email?.toLowerCase() === cleanEmail);
    if (alreadyExists) {
      await showError('Account exists', 'A user with this email already exists');
      return;
    }

    if (cleanName.length < 2) {
      await showError('Invalid name', 'Name must be at least 2 characters');
      return;
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      await showError('Invalid email', 'Please enter a valid email address');
      return;
    }

    // Strong Password Validation
    if (!PASSWORD_REGEX.test(password)) {
      setDismissedRules(false);
      setShowPasswordRules(true);
      await showError(
        'Weak password',
        'Password must be at least 8 characters long and include an uppercase letter, a lowercase letter, a number, and a special character (@ $ ! % * ? & # _ -).'
      );
      return;
    }

    dispatch(addUser({ name: cleanName, email: cleanEmail, password, role }));

    await showSuccess('Account created', 'You can now log in with your new account');
    navigate('/login');
  };

  return (
    <div className="signup-page">
      <form className="signup-card" onSubmit={handleSignup}>
        <h1>Register Yourself First</h1>

        <label className="field">
          Name
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </label>

        <label className="field">
          Email
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>

        <div className="field password-field">
          <div className="password-label-row">
            <label htmlFor="signup-password">Password</label>
            <button
              type="button"
              className="password-info-btn"
              onClick={handleToggleRules}
              aria-label="Password requirements"
              title="Password requirements"
            >
              <i className="fa-solid fa-circle-info"></i>
            </button>
          </div>
          <div className="password-input-wrapper">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={handlePasswordFocus}
              onClick={handlePasswordFocus}
              autoComplete="new-password"
              aria-describedby={showPasswordRules ? 'password-rules-popup' : undefined}
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              <i className={showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'}></i>
            </button>
          </div>

          {showPasswordRules && (
            <div
              id="password-rules-popup"
              className="password-rules-card"
              role="region"
              aria-label="Password requirements"
            >
              <div className="password-rules-header">
                <span className="password-rules-title">
                  <i className="fa-solid fa-shield-halved"></i>
                  Password Requirements
                </span>
                <button
                  type="button"
                  className="password-rules-close"
                  onClick={handleCloseRules}
                  aria-label="Close password instructions"
                  title="Close"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>

              <ul className="password-rules-list">
                {passwordRules.map((rule) => (
                  <li key={rule.id} className={rule.met ? 'rule-item met' : 'rule-item'}>
                    <i
                      className={
                        rule.met ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'
                      }
                    ></i>
                    <span>{rule.label}</span>
                  </li>
                ))}
              </ul>

              {password.length > 0 && (
                <div className="password-strength">
                  <div className="password-strength-track">
                    <div
                      className={`password-strength-fill ${strength}`}
                      style={{ width: `${(metCount / passwordRules.length) * 100}%` }}
                    ></div>
                  </div>
                  <span className={`password-strength-label ${strength}`}>
                    {strengthLabel}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        <label className="field">
          Role
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </label>

        <button type="submit" className="signup-btn">
          Register
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
};

export default Signup;
