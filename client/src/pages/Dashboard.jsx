import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../utils/api';
import Navbar from '../components/Navbar';

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
      return;
    }

    if (user) {
      loadDashboard();
    }
  }, [user, authLoading, navigate]);

  const loadDashboard = async () => {
    try {
      const result = await userAPI.getDashboard();
      if (result.success) {
        setDashboardData(result.data);
        if (result.data.user) {
          localStorage.setItem('user', JSON.stringify(result.data.user));
        }
      }
    } catch (error) {
      console.error('Dashboard load error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center pt-20">
          <div className="text-primary text-xl">Loading...</div>
        </div>
      </>
    );
  }

  const userData = dashboardData?.user || user;

  return (
    <>
      <Navbar />
      {user?.isAdmin && (
        <Link
          to="/admin/dashboard"
          className="fixed top-1/2 right-0 -translate-y-1/2 rotate-[-90deg] bg-gradient-admin text-darker px-6 py-3 font-semibold rounded-t-lg transition-all duration-300 hover:-translate-x-1 z-50 shadow-[0_5px_15px_rgba(245,158,11,0.4)]"
        >
          Admin Panel
        </Link>
      )}
      <section className="pt-32 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 text-primary">
            Welcome, {userData?.fullName || 'User'}
          </h1>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="stat-card">
              <h3 className="text-4xl font-bold text-primary mb-2">
                Rs. {userData?.walletBalance?.toFixed(2) || '0.00'}
              </h3>
              <p className="text-light/80">Total Earnings</p>
            </div>
            <div className="stat-card">
              <h3 className="text-4xl font-bold text-primary mb-2">
                {userData?.videosWatched || 0}
              </h3>
              <p className="text-light/80">Videos Watched</p>
            </div>
            <div className="stat-card">
              <h3 className="text-4xl font-bold text-primary mb-2">
                {userData?.totalReferrals || 0}
              </h3>
              <p className="text-light/80">Referrals</p>
            </div>
            <div className="stat-card">
              <h3 className="text-4xl font-bold text-primary mb-2">
                Rs. {userData?.walletBalance?.toFixed(2) || '0.00'}
              </h3>
              <p className="text-light/80">Available for Withdrawal</p>
            </div>
          </div>

          <div className="mt-12">
            <h2 className="text-3xl font-bold mb-6 text-primary">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Link to="/videos" className="glass-hover rounded-2xl p-8 text-center block">
                <h3 className="text-primary text-2xl mb-2">Watch Videos</h3>
                <p className="text-light/80">Earn Rs. 0.10 per video</p>
              </Link>
              <Link to="/tasks" className="glass-hover rounded-2xl p-8 text-center block">
                <h3 className="text-primary text-2xl mb-2">Complete Tasks</h3>
                <p className="text-light/80">Earn up to Rs. 5 per task</p>
              </Link>
              <Link to="/referrals" className="glass-hover rounded-2xl p-8 text-center block">
                <h3 className="text-primary text-2xl mb-2">Refer Friends</h3>
                <p className="text-light/80">Earn 20% commission</p>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Dashboard;

