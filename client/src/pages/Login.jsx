import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../utils/api';
import Navbar from '../components/Navbar';
import Toast from '../components/Toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ isOpen: false, message: '', type: 'success' });
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please enter both email and password.');
      setLoading(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      setLoading(false);
      return;
    }

    try {
      const result = await authAPI.login(email, password);
      
      if (result.success) {
        console.log('Login response:', result.data);
        const userData = result.data.user || result.data;
        const token = result.data.token;
        
        login(userData, token);
        
        setToast({ isOpen: true, message: 'Login successful!', type: 'success' });
        
        setTimeout(() => {
          if (userData.isAdmin === true) {
            console.log('Admin user detected, redirecting to admin dashboard');
            navigate('/admin/dashboard');
          } else {
            console.log('Regular user, redirecting to user dashboard');
            navigate('/dashboard');
          }
        }, 500);
      } else {
        const errorMessage = result.data?.message || result.message || 'Login failed';
        setError(errorMessage);
        setToast({ isOpen: true, message: errorMessage, type: 'error' });
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Network error. Please check if backend is running.');
      setToast({ isOpen: true, message: 'Network error. Please check if backend is running.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen flex items-center justify-center px-4 pt-20">
        <div className="glass rounded-3xl p-10 w-full max-w-md relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-primary"></div>
          <h2 className="text-3xl font-bold text-primary text-center mb-8">Login to DribZap</h2>
          
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-primary font-medium mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light focus:outline-none focus:border-primary focus:shadow-[0_0_15px_rgba(0,245,255,0.3)] transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-primary font-medium mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light focus:outline-none focus:border-primary focus:shadow-[0_0_15px_rgba(0,245,255,0.3)] transition-all"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-primary text-darker py-4 rounded-lg font-semibold text-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(0,245,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-light/70">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary font-medium hover:text-primary/80 transition-colors">
                Register here
              </Link>
            </p>
          </div>
        </div>
      </div>

      <Toast
        isOpen={toast.isOpen}
        onClose={() => setToast({ ...toast, isOpen: false })}
        message={toast.message}
        type={toast.type}
      />
    </>
  );
};

export default Login;

