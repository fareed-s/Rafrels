import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../utils/api';
import Navbar from '../../components/Navbar';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AdminDashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (!user.isAdmin) {
      navigate('/dashboard');
      return;
    }
    
    loadDashboard();
    const interval = setInterval(loadDashboard, 30000);
    return () => clearInterval(interval);
  }, [user, authLoading, navigate]);

  const loadDashboard = async () => {
    try {
      const result = await adminAPI.getDashboardStats();
      if (result.success) {
        setStats(result.data);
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
          <div className="text-admin-accent text-xl">Loading dashboard data...</div>
        </div>
      </>
    );
  }

  if (!user || !user.isAdmin) {
    return null;
  }

  const chartData = stats?.chartData || {};
  const userLabels = chartData.userRegistrations?.map(item => `${item._id.day}/${item._id.month}`) || [];
  const userData = chartData.userRegistrations?.map(item => item.count) || [];
  const earningsLabels = chartData.earningsData?.map(item => `${item._id.day}/${item._id.month}`) || [];
  const earningsData = chartData.earningsData?.map(item => item.totalEarnings) || [];

  const chartConfig = {
    labels: userLabels.length > 0 ? userLabels : earningsLabels,
    datasets: [
      {
        label: 'User Registrations',
        data: userData.length > 0 ? userData : Array(earningsData.length).fill(0),
        borderColor: 'rgb(99, 102, 241)',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        tension: 0.4,
        fill: true,
        yAxisID: 'y'
      },
      {
        label: 'Daily Earnings (Rs.)',
        data: earningsData.length > 0 ? earningsData : Array(userData.length).fill(0),
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true,
        yAxisID: 'y1'
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Platform Analytics (Last 7 Days)'
      }
    },
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        beginAtZero: true,
        title: {
          display: true,
          text: 'User Registrations'
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        beginAtZero: true,
        title: {
          display: true,
          text: 'Earnings (Rs.)'
        },
        grid: {
          drawOnChartArea: false,
        },
      }
    }
  };

  return (
    <>
      <Navbar />
      <div className="flex min-h-screen pt-16">
        <aside className="w-64 bg-[rgba(13,27,42,0.9)] backdrop-blur-md border-r border-white/12 fixed h-[calc(100vh-64px)] overflow-y-auto">
          <div className="p-6 border-b border-white/12 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-admin flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-darker">
              AD
            </div>
            <h3 className="text-admin-accent font-semibold">Admin User</h3>
            <p className="text-light/70 text-sm">Super Administrator</p>
          </div>
          <nav className="p-4 space-y-2">
            <Link to="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-admin text-darker font-semibold">
              <span>📊</span> Dashboard
            </Link>
            <Link to="/admin/users" className="flex items-center gap-3 px-4 py-3 rounded-lg text-light hover:bg-white/5 hover:text-admin-accent transition-all">
              <span>👥</span> Users Management
            </Link>
            <Link to="/admin/approvals" className="flex items-center gap-3 px-4 py-3 rounded-lg text-light hover:bg-white/5 hover:text-admin-accent transition-all">
              <span>✅</span> Pending Approvals
            </Link>
            <Link to="/admin/videos" className="flex items-center gap-3 px-4 py-3 rounded-lg text-light hover:bg-white/5 hover:text-admin-accent transition-all">
              <span>🎬</span> Videos Management
            </Link>
            <Link to="/admin/tasks" className="flex items-center gap-3 px-4 py-3 rounded-lg text-light hover:bg-white/5 hover:text-admin-accent transition-all">
              <span>✅</span> Tasks Management
            </Link>
            <Link to="/admin/withdrawals" className="flex items-center gap-3 px-4 py-3 rounded-lg text-light hover:bg-white/5 hover:text-admin-accent transition-all">
              <span>💰</span> Withdrawals
            </Link>
            <Link to="/admin/settings" className="flex items-center gap-3 px-4 py-3 rounded-lg text-light hover:bg-white/5 hover:text-admin-accent transition-all">
              <span>⚙️</span> Settings
            </Link>
          </nav>
        </aside>

        <main className="flex-1 ml-64 p-8">
          <div className="flex justify-between items-center mb-8 pb-6 border-b border-white/12">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-admin-accent to-[#d97706] bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
            <div className="flex gap-4">
              <button className="btn-admin">📥 Export Report</button>
              <button onClick={loadDashboard} className="btn-admin bg-white/8 text-light border border-white/12">
                🔄 Refresh Data
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="glass-hover rounded-2xl p-6 flex items-center">
              <div className="text-4xl mr-4">💰</div>
              <div>
                <h3 className="text-2xl font-bold text-admin-accent mb-1">
                  Rs. {(stats?.totalRevenue || 0).toFixed(2)}
                </h3>
                <p className="text-light/80 text-sm">Total Revenue</p>
              </div>
            </div>
            <div className="glass-hover rounded-2xl p-6 flex items-center">
              <div className="text-4xl mr-4">👥</div>
              <div>
                <h3 className="text-2xl font-bold text-admin-accent mb-1">
                  {stats?.totalUsers || 0}
                </h3>
                <p className="text-light/80 text-sm">Total Users</p>
              </div>
            </div>
            <div className="glass-hover rounded-2xl p-6 flex items-center">
              <div className="text-4xl mr-4">📤</div>
              <div>
                <h3 className="text-2xl font-bold text-admin-accent mb-1">
                  Rs. {(stats?.totalProcessedAmount || 0).toFixed(2)}
                </h3>
                <p className="text-light/80 text-sm">Total Withdrawals</p>
              </div>
            </div>
            <div className="glass-hover rounded-2xl p-6 flex items-center">
              <div className="text-4xl mr-4">⏳</div>
              <div>
                <h3 className="text-2xl font-bold text-admin-accent mb-1">
                  {stats?.pendingWithdrawals || 0}
                </h3>
                <p className="text-light/80 text-sm">Pending Withdrawals</p>
              </div>
            </div>
          </div>

          <div className="glass-hover rounded-2xl p-6 mb-8">
            <h3 className="text-xl font-bold text-admin-accent mb-4">Platform Analytics</h3>
            <div className="h-64">
              <Line data={chartConfig} options={chartOptions} />
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-admin-accent mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Link to="/admin/users" className="glass-hover rounded-2xl p-6 block">
                <h3 className="text-xl font-bold text-admin-accent mb-2">Manage Users</h3>
                <p className="text-light/80">View and manage all users</p>
              </Link>
              <Link to="/admin/videos" className="glass-hover rounded-2xl p-6 block">
                <h3 className="text-xl font-bold text-admin-accent mb-2">Manage Videos</h3>
                <p className="text-light/80">Add and manage video content</p>
              </Link>
              <Link to="/admin/tasks" className="glass-hover rounded-2xl p-6 block">
                <h3 className="text-xl font-bold text-admin-accent mb-2">Manage Tasks</h3>
                <p className="text-light/80">Add and manage user tasks</p>
              </Link>
              <Link to="/admin/withdrawals" className="glass-hover rounded-2xl p-6 block">
                <h3 className="text-xl font-bold text-admin-accent mb-2">Process Withdrawals</h3>
                <p className="text-light/80">Approve or reject withdrawal requests</p>
              </Link>
            </div>
          </div>

          <div className="glass-hover rounded-2xl p-6">
            <h2 className="text-xl font-bold text-admin-accent mb-4">Recent Activity</h2>
            {stats?.recentActivities && stats.recentActivities.length > 0 ? (
              <div className="space-y-4">
                {stats.recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-center p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-all">
                    <div className="flex-1">
                      <p className="text-light">
                        <strong>{activity.userName}</strong> - {activity.description}
                      </p>
                      <p className="text-light/60 text-sm mt-1">
                        {new Date(activity.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-admin-accent font-semibold">Rs. {activity.amount}</span>
                      <span className={`ml-2 px-2 py-1 rounded text-xs ${
                        activity.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                        activity.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {activity.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-light/70">No recent activities found</p>
            )}
          </div>
        </main>
      </div>
    </>
  );
};

export default AdminDashboard;

