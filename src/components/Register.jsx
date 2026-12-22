import { useState } from 'react';
import { trackEvent } from '../utils/analytics';

function Register({ onRegisterSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleRegister = (e) => {
    e.preventDefault();

    setLoading(true);
    setErrorMessage('');

    try {
      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = JSON.parse(
        localStorage.getItem('equitynestUser') || 'null'
      );

      if (existingUser?.email === normalizedEmail) {
        throw new Error('This email is already registered.');
      }

      const newUser = {
        name: name.trim(),
        email: normalizedEmail,
        password
      };

      localStorage.setItem(
        'equitynestUser',
        JSON.stringify(newUser)
      );

      trackEvent('sign_up', { page: 'Register', label: 'web_local_register' });

      alert('Registration successful! Please log in.');

      onRegisterSuccess?.();

    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Create EquityNest Account</h2>

      <form onSubmit={handleRegister}>
        <input
          type="text"
          placeholder="Enter Your Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Enter Your Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Create Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />

        {errorMessage && (
          <p style={{ color: 'red', fontSize: '14px' }}>
            {errorMessage}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Creating Account...' : 'Register'}
        </button>
      </form>
    </div>
  );
}

export default Register;