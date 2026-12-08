import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Redirect authenticated users to their role home page
  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      if (isRegister) {
        const { ok, data } = await apiFetch('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, phone, password }),
        });

        if (!ok) {
          setError(data.message || 'Registration failed');
          return;
        }

        setSuccess('Registration successful. Please log in.');
        setIsRegister(false);
        setPassword('');
      } else {
        const { ok, data } = await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });

        if (!ok) {
          setError(data.message || 'Invalid credentials');
          return;
        }

        login(data.token, data.user);
        navigate(data.user.role === 'doctor' ? '/doctor' : '/my-appointments');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container auth-container">
      <div className="card">
        <h1 className="page-title">{isRegister ? 'Create Patient Account' : 'MediSlot Login'}</h1>

        {error && <p className="alert-error">{error}</p>}
        {success && <p className="alert-success">{success}</p>}

        <form onSubmit={handleSubmit} className="form">
          {isRegister && (
            <>
              <label className="form-label">
                Full Name
                <input
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>

              <label className="form-label">
                Phone (10 digits)
                <input
                  type="text"
                  className="form-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  required
                />
              </label>
            </>
          )}

          <label className="form-label">
            Email
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="form-label">
            Password
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Please wait…' : isRegister ? 'Register' : 'Login'}
          </button>
        </form>

        <div className="auth-toggle">
          <button
            type="button"
            className="btn-link"
            onClick={() => {
              setIsRegister((prev) => !prev);
              setError('');
              setSuccess('');
            }}
          >
            {isRegister ? 'Already have an account? Login' : 'New patient? Register here'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
