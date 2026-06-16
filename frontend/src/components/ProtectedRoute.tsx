import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { authService } from '../services/authService';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * Protected Route Component
 * Redirects to login if user is not authenticated
 * Uses async check to prevent blocking
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    // Check auth asynchronously to prevent blocking
    const checkAuth = () => {
      try {
        setIsAuthenticated(authService.isLoggedIn());
      } catch (error) {
        console.error('Error checking auth in ProtectedRoute:', error);
        setIsAuthenticated(false);
      }
    };

    // Use requestIdleCallback or setTimeout to avoid blocking
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      (window as any).requestIdleCallback(checkAuth, { timeout: 50 });
    } else {
      setTimeout(checkAuth, 0);
    }
  }, []);

  // Show nothing while checking (prevents flash)
  if (isAuthenticated === null) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;

