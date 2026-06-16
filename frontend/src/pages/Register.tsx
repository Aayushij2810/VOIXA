import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import VoixaLogo from '../components/VoixaLogo';

const Register = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!email || !email.trim()) {
      setError('Email is required');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 3) {
      setError('Password must be at least 3 characters');
      return;
    }

    setIsLoading(true);

    try {
      const response = await authService.register(
        username,
        password,
        confirmPassword,
        email.trim()
      );

      if (response.success) {
        navigate('/dashboard');
      } else {
        setError(response.message || 'Registration failed');
      }
    } catch (error: any) {
      setError(error.message || 'An error occurred during registration');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-off-white flex flex-col items-center justify-center p-6">
      {/* VOIXA Logo */}
      <div className="mb-8">
        <VoixaLogo size={100} />
      </div>

      {/* Registration Form */}
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-semibold text-gray-900 text-center mb-2">
          Create Account
        </h1>
        <p className="text-medium-gray text-center mb-8">
          Join VOIXA to save your favorite places
        </p>

        <form onSubmit={handleRegister} className="space-y-4">
          {/* Username Input */}
          <div>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange focus:border-transparent bg-white text-gray-900 placeholder-gray-400"
              required
              minLength={3}
              autoComplete="username"
            />
          </div>

          {/* Email Input (Required) */}
          <div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange focus:border-transparent bg-white text-gray-900 placeholder-gray-400"
              required
              autoComplete="email"
            />
          </div>

          {/* Password Input */}
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange focus:border-transparent bg-white text-gray-900 placeholder-gray-400"
              required
              minLength={3}
              autoComplete="new-password"
            />
          </div>

          {/* Confirm Password Input */}
          <div>
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange focus:border-transparent bg-white text-gray-900 placeholder-gray-400"
              required
              minLength={3}
              autoComplete="new-password"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="text-red-500 text-sm text-center">
              {error}
            </div>
          )}

          {/* Register Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 rounded-lg bg-primary-orange text-white font-semibold transition-all duration-200 ${
              isLoading
                ? 'opacity-75 cursor-not-allowed'
                : 'hover:bg-opacity-90 active:scale-98'
            }`}
          >
            {isLoading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        {/* Login Link */}
        <div className="mt-6 text-center">
          <p className="text-medium-gray text-sm">
            Already have an account?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-primary-orange font-medium hover:underline"
            >
              Sign in
            </button>
          </p>
        </div>

        {/* Reset Password Link */}
        <div className="mt-4 text-center">
          <button
            onClick={() => navigate('/reset-password')}
            className="text-primary-orange text-sm font-medium hover:underline"
          >
            Forgot Password?
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;

