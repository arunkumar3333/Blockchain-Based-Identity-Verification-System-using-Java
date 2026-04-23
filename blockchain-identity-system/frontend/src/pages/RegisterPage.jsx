import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authAPI } from '../api/api';
import { FaShieldAlt, FaEye, FaEyeSlash } from 'react-icons/fa';

// ── Validation helpers ────────────────────────────────────────────────────────

const validateForm = (data) => {
  const errors = {};

  if (!data.fullName.trim()) {
    errors.fullName = 'Full name is required';
  }

  if (!data.email.trim()) {
    errors.email = 'Email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Invalid email format';
  }

  if (!data.password) {
    errors.password = 'Password is required';
  } else if (data.password.length < 8) {
    errors.password = 'Password must be at least 8 characters';
  } else if (!/[A-Z]/.test(data.password)) {
    errors.password = 'Must contain at least one uppercase letter';
  } else if (!/[0-9]/.test(data.password)) {
    errors.password = 'Must contain at least one number';
  } else if (!/[!@#$%^&*]/.test(data.password)) {
    errors.password = 'Must contain at least one special character (!@#$%^&*)';
  }

  if (!data.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password';
  } else if (data.password !== data.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  if (data.phoneNumber && !/^\+?[\d\s\-()\\.]{7,15}$/.test(data.phoneNumber)) {
    errors.phoneNumber = 'Invalid phone number format';
  }

  return errors;
};

// ── Field component — defined OUTSIDE RegisterPage to avoid remount on render ─

const Field = ({ id, label, required = true, error, children }) => (
  <div className="form-group">
    <label htmlFor={id}>
      {label}
      {required && <span className="required"> *</span>}
    </label>
    {children}
    {error && (
      <span id={`${id}-error`} className="error-text" role="alert">
        {error}
      </span>
    )}
  </div>
);

// ── Component ─────────────────────────────────────────────────────────────────

const RegisterPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    address: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error('Please fix the errors before submitting');
      return;
    }

    setLoading(true);
    try {
      const { confirmPassword, ...submitData } = formData;
      await authAPI.register(submitData);
      toast.success('Account created! You can now sign in.');
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <div className="auth-header">
          <FaShieldAlt className="auth-icon" />
          <h1>Create Account</h1>
          <p>Register to access the identity verification system</p>
        </div>

        <form onSubmit={handleSubmit} noValidate aria-label="Registration form">
          <div className="form-grid">

            {/* Full Name */}
            <Field id="fullName" label="Full Name" error={errors.fullName}>
              <input
                id="fullName"
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                className={errors.fullName ? 'input-error' : ''}
                aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                aria-invalid={!!errors.fullName}
                autoComplete="name"
              />
            </Field>

            {/* Email */}
            <Field id="email" label="Email Address" error={errors.email}>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className={errors.email ? 'input-error' : ''}
                aria-describedby={errors.email ? 'email-error' : undefined}
                aria-invalid={!!errors.email}
                autoComplete="email"
              />
            </Field>

            {/* Password */}
            <Field id="password" label="Password" error={errors.password}>
              <div className="input-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min 8 chars, uppercase, number, special"
                  className={errors.password ? 'input-error' : ''}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  aria-invalid={!!errors.password}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </Field>

            {/* Confirm Password */}
            <Field id="confirmPassword" label="Confirm Password" error={errors.confirmPassword}>
              <div className="input-wrapper">
                <input
                  id="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  className={errors.confirmPassword ? 'input-error' : ''}
                  aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
                  aria-invalid={!!errors.confirmPassword}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </Field>

            {/* Phone */}
            <Field id="phoneNumber" label="Phone Number" required={false} error={errors.phoneNumber}>
              <input
                id="phoneNumber"
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                placeholder="+91 XXXXXXXXXX (optional)"
                className={errors.phoneNumber ? 'input-error' : ''}
                aria-describedby={errors.phoneNumber ? 'phoneNumber-error' : undefined}
                aria-invalid={!!errors.phoneNumber}
                autoComplete="tel"
              />
            </Field>

          </div>

          {/* Address — full width */}
          <Field id="address" label="Address" required={false} error={errors.address}>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter your address (optional)"
              rows={3}
              className={errors.address ? 'input-error' : ''}
            />
          </Field>

          <p className="register-note">
            📋 Document details (Aadhaar / Passport) will be collected during identity verification by an authority.
          </p>

          <button type="submit" className="btn-primary btn-full" disabled={loading}>
            {loading ? <span className="spinner-sm" /> : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
