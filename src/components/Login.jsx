import { useState } from 'react';
import { trackEvent } from '../utils/analytics';

function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();

    setLoading(true);
    setErrorMessage('');

    try {
      const savedUser = localStorage.getItem('equitynestUser');

      if (!savedUser) {
        throw new Error('Please register before logging in.');
      }

      const user = JSON.parse(savedUser);

      if (
        email.trim().toLowerCase() !== user.email ||
        password !== user.password
      ) {
        throw new Error('Invalid email or password.');
      }

      const loggedInUser = {
        name: user.name,
        email: user.email
      };

      localStorage.setItem(
        'equitynestLoggedInUser',
        JSON.stringify(loggedInUser)
      );

      trackEvent('login_success', { page: 'Login', label: 'web_local_login' });

      alert('Login successful! Welcome to EquityNest.');

      onLoginSuccess?.(loggedInUser);

    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <h2>EquityNest Login</h2>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {errorMessage && (
          <p style={{ color: 'red', fontSize: '14px' }}>
            {errorMessage}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
}

export default Login;