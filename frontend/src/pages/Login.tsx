import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import VoixaLogo from '../components/VoixaLogo';

const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await authService.login(username, password);

      if (response.success) {
        navigate('/dashboard');
      } else {
        setError(response.message || 'Login failed');
      }
    } catch (error: any) {
      setError(error.message || 'An error occurred during login');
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

      {/* Login Form */}
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-semibold text-gray-900 text-center mb-2">
          Welcome to VOIXA
        </h1>
        <p className="text-medium-gray text-center mb-8">
          Sign in to continue
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          {/* Username Input */}
          <div>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-orange focus:border-transparent bg-white text-gray-900 placeholder-gray-400"
              required
              autoComplete="username"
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
              autoComplete="current-password"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="text-red-500 text-sm text-center">
              {error}
            </div>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 rounded-lg bg-primary-orange text-white font-semibold transition-all duration-200 ${
              isLoading
                ? 'opacity-75 cursor-not-allowed'
                : 'hover:bg-opacity-90 active:scale-98'
            }`}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Reset Password Link */}
        <div className="mt-4 text-center">
          <button
            onClick={() => navigate('/reset-password')}
            className="text-primary-orange text-sm font-medium hover:underline"
          >
            Forgot Password?
          </button>
        </div>

        {/* Register Link */}
        <div className="mt-6 text-center">
          <p className="text-medium-gray text-sm">
            Don't have an account?{' '}
            <button
              onClick={() => navigate('/register')}
              className="text-primary-orange font-medium hover:underline"
            >
              Sign up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;

