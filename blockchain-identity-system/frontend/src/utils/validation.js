/**
 * Client-side validation utilities for form inputs.
 */

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) return 'Email is required';
  if (!re.test(email)) return 'Invalid email format';
  return null;
};

export const validatePassword = (password) => {
  if (!password) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
  if (!/[!@#$%^&*]/.test(password)) return 'Password must contain at least one special character (!@#$%^&*)';
  return null;
};

export const validateRequired = (value, fieldName) => {
  if (!value || value.trim() === '') return `${fieldName} is required`;
  return null;
};

export const validateDocumentId = (docId, docType) => {
  if (!docId) return 'Document ID is required';
  if (docType === 'AADHAAR' && !/^\d{12}$/.test(docId)) {
    return 'Aadhaar number must be exactly 12 digits';
  }
  if (docType === 'PASSPORT' && !/^[A-Z][0-9]{7}$/.test(docId)) {
    return 'Passport number must be in format: A1234567';
  }
  return null;
};

export const validatePhone = (phone) => {
  if (!phone) return null; // optional
  if (!/^\+?[\d\s\-()]{10,15}$/.test(phone)) return 'Invalid phone number format';
  return null;
};

export const validateDateOfBirth = (dob) => {
  if (!dob) return 'Date of birth is required';
  const date = new Date(dob);
  const today = new Date();
  const age = today.getFullYear() - date.getFullYear();
  if (isNaN(date.getTime())) return 'Invalid date format';
  if (age < 18) return 'You must be at least 18 years old';
  if (age > 120) return 'Invalid date of birth';
  return null;
};

export const validateCredentialHash = (hash) => {
  if (!hash) return 'Credential hash is required';
  if (!/^[a-f0-9]{64}$/.test(hash)) return 'Invalid hash format (must be 64 hex characters)';
  return null;
};

/**
 * Validates the basic registration form (no document fields required at signup).
 * Document details are collected later during authority verification.
 */
export const validateRegistrationForm = (formData) => {
  const errors = {};

  const nameError = validateRequired(formData.fullName, 'Full name');
  if (nameError) errors.fullName = nameError;

  const emailError = validateEmail(formData.email);
  if (emailError) errors.email = emailError;

  const passwordError = validatePassword(formData.password);
  if (passwordError) errors.password = passwordError;

  const phoneError = validatePhone(formData.phoneNumber);
  if (phoneError) errors.phoneNumber = phoneError;

  return errors;
};
