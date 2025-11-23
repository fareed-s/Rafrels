import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (user && user.isAdmin && location.pathname.startsWith('/admin')) {
    return (
      <nav className="fixed top-0 w-full z-50 bg-[rgba(13,27,42,0.95)] backdrop-blur-md border-b border-white/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h2 className="text-2xl font-bold text-primary relative">
                DribZap <span className="bg-admin-accent text-white px-2 py-0.5 rounded-xl text-xs ml-2">Admin</span>
              </h2>
            </div>
            <div className="hidden md:flex gap-8">
              <Link to="/admin/dashboard" className={`nav-link ${isActive('/admin/dashboard') ? 'active' : ''}`}>
                Dashboard
              </Link>
              <Link to="/admin/users" className={`nav-link ${isActive('/admin/users') ? 'active' : ''}`}>
                Users
              </Link>
              <Link to="/admin/withdrawals" className={`nav-link ${isActive('/admin/withdrawals') ? 'active' : ''}`}>
                Withdrawals
              </Link>
              <button onClick={handleLogout} className="nav-link">
                Logout
              </button>
            </div>
            <button
              className="md:hidden flex flex-col gap-1.5 p-1"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <span className={`w-6 h-0.5 bg-primary transition-all ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
              <span className={`w-6 h-0.5 bg-primary transition-all ${isMenuOpen ? 'opacity-0' : ''}`}></span>
              <span className={`w-6 h-0.5 bg-primary transition-all ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
            </button>
          </div>
          {isMenuOpen && (
            <div className="md:hidden py-4 space-y-4">
              <Link to="/admin/dashboard" className="block nav-link" onClick={() => setIsMenuOpen(false)}>Dashboard</Link>
              <Link to="/admin/users" className="block nav-link" onClick={() => setIsMenuOpen(false)}>Users</Link>
              <Link to="/admin/withdrawals" className="block nav-link" onClick={() => setIsMenuOpen(false)}>Withdrawals</Link>
              <button onClick={handleLogout} className="block nav-link w-full text-left">Logout</button>
            </div>
          )}
        </div>
      </nav>
    );
  }

  if (user) {
    return (
      <nav className="fixed top-0 w-full z-50 bg-[rgba(13,27,42,0.8)] backdrop-blur-md border-b border-white/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/dashboard">
                <h2 className="text-2xl font-bold text-primary relative">
                  DribZap
                </h2>
              </Link>
            </div>
            <div className="hidden md:flex gap-8">
              <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>
                Dashboard
              </Link>
              <Link to="/videos" className={`nav-link ${isActive('/videos') ? 'active' : ''}`}>
                Videos
              </Link>
              <Link to="/tasks" className={`nav-link ${isActive('/tasks') ? 'active' : ''}`}>
                Tasks
              </Link>
              <Link to="/referrals" className={`nav-link ${isActive('/referrals') ? 'active' : ''}`}>
                Referrals
              </Link>
              <Link to="/withdraw" className={`nav-link ${isActive('/withdraw') ? 'active' : ''}`}>
                Withdraw
              </Link>
              {user.isAdmin && (
                <Link to="/admin/dashboard" className="nav-link text-admin-accent">
                  Admin Panel
                </Link>
              )}
              <button onClick={handleLogout} className="nav-link">
                Logout
              </button>
            </div>
            <button
              className="md:hidden flex flex-col gap-1.5 p-1"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <span className={`w-6 h-0.5 bg-primary transition-all ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
              <span className={`w-6 h-0.5 bg-primary transition-all ${isMenuOpen ? 'opacity-0' : ''}`}></span>
              <span className={`w-6 h-0.5 bg-primary transition-all ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
            </button>
          </div>
          {isMenuOpen && (
            <div className="md:hidden py-4 space-y-4">
              <Link to="/dashboard" className="block nav-link" onClick={() => setIsMenuOpen(false)}>Dashboard</Link>
              <Link to="/videos" className="block nav-link" onClick={() => setIsMenuOpen(false)}>Videos</Link>
              <Link to="/tasks" className="block nav-link" onClick={() => setIsMenuOpen(false)}>Tasks</Link>
              <Link to="/referrals" className="block nav-link" onClick={() => setIsMenuOpen(false)}>Referrals</Link>
              <Link to="/withdraw" className="block nav-link" onClick={() => setIsMenuOpen(false)}>Withdraw</Link>
              {user.isAdmin && (
                <Link to="/admin/dashboard" className="block nav-link text-admin-accent" onClick={() => setIsMenuOpen(false)}>Admin Panel</Link>
              )}
              <button onClick={handleLogout} className="block nav-link w-full text-left">Logout</button>
            </div>
          )}
        </div>
      </nav>
    );
  }

  return (
    <nav className="fixed top-0 w-full z-50 bg-[rgba(13,27,42,0.8)] backdrop-blur-md border-b border-white/12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/">
              <h2 className="text-2xl font-bold text-primary relative">
                DribZap
              </h2>
            </Link>
          </div>
          <div className="hidden md:flex gap-8">
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
              Home
            </Link>
            <Link to="/login" className={`nav-link ${isActive('/login') ? 'active' : ''}`}>
              Login
            </Link>
            <Link to="/register" className={`nav-link ${isActive('/register') ? 'active' : ''}`}>
              Register
            </Link>
          </div>
          <button
            className="md:hidden flex flex-col gap-1.5 p-1"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <span className={`w-6 h-0.5 bg-primary transition-all ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
            <span className={`w-6 h-0.5 bg-primary transition-all ${isMenuOpen ? 'opacity-0' : ''}`}></span>
            <span className={`w-6 h-0.5 bg-primary transition-all ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
          </button>
        </div>
        {isMenuOpen && (
          <div className="md:hidden py-4 space-y-4">
            <Link to="/" className="block nav-link" onClick={() => setIsMenuOpen(false)}>Home</Link>
            <Link to="/login" className="block nav-link" onClick={() => setIsMenuOpen(false)}>Login</Link>
            <Link to="/register" className="block nav-link" onClick={() => setIsMenuOpen(false)}>Register</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
