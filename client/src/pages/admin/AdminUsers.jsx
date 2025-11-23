import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../utils/api';
import Navbar from '../../components/Navbar';

const AdminUsers = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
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
    
    loadUsers();
  }, [user, authLoading, navigate, currentPage, search]);

  useEffect(() => {
    console.log('AdminUsers - User state:', { user, isAdmin: user?.isAdmin, authLoading });
  }, [user, authLoading]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const result = await adminAPI.getUsers(currentPage, 10, search);
      if (result.success) {
        setUsers(result.data.users || []);
        setPagination(result.data.pagination);
      }
    } catch (error) {
      console.error('Users load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'Active';
    
    if (!confirm(`Are you sure you want to ${currentStatus === 'Active' ? 'block' : 'unblock'} this user?`)) {
      return;
    }

    try {
      const result = await adminAPI.updateUser(userId, { isVerified: !newStatus });
      if (result.success) {
        alert(`User ${!newStatus ? 'activated' : 'blocked'} successfully!`);
        loadUsers();
      } else {
        alert('Failed to update user status: ' + result.message);
      }
    } catch (error) {
      alert('Failed to update user status');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    loadUsers();
  };

  if (authLoading || (loading && users.length === 0)) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center pt-20">
          <div className="text-admin-accent text-xl">Loading...</div>
        </div>
      </>
    );
  }

  if (!user || !user.isAdmin) {
    return null;
  }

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
            <Link to="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-lg text-light hover:bg-white/5 hover:text-admin-accent transition-all">
              <span>📊</span> Dashboard
            </Link>
            <Link to="/admin/users" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-admin text-darker font-semibold">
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
              Users Management
            </h1>
            <button className="btn-admin bg-white/8 text-light border border-white/12">
              📥 Export Users
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="glass-hover rounded-2xl p-6 flex items-center">
              <div className="text-4xl mr-4">👥</div>
              <div>
                <h3 className="text-2xl font-bold text-admin-accent mb-1">{users.length}</h3>
                <p className="text-light/80 text-sm">Total Users</p>
              </div>
            </div>
            <div className="glass-hover rounded-2xl p-6 flex items-center">
              <div className="text-4xl mr-4">✅</div>
              <div>
                <h3 className="text-2xl font-bold text-admin-accent mb-1">
                  {users.filter(u => u.status === 'Active').length}
                </h3>
                <p className="text-light/80 text-sm">Active Users</p>
              </div>
            </div>
            <div className="glass-hover rounded-2xl p-6 flex items-center">
              <div className="text-4xl mr-4">💰</div>
              <div>
                <h3 className="text-2xl font-bold text-admin-accent mb-1">
                  {users.filter(u => (u.walletBalance || 0) > 0).length}
                </h3>
                <p className="text-light/80 text-sm">Earning Users</p>
              </div>
            </div>
            <div className="glass-hover rounded-2xl p-6 flex items-center">
              <div className="text-4xl mr-4">🔗</div>
              <div>
                <h3 className="text-2xl font-bold text-admin-accent mb-1">
                  {users.filter(u => (u.totalReferrals || 0) > 0).length}
                </h3>
                <p className="text-light/80 text-sm">Referral Users</p>
              </div>
            </div>
          </div>

          <div className="glass-hover rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-admin-accent">All Users</h2>
              <form onSubmit={handleSearch} className="flex gap-2">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search users..."
                  className="px-4 py-2 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light focus:outline-none focus:border-admin-accent"
                />
                <button type="submit" className="btn-admin px-4">Search</button>
              </form>
            </div>

            {loading ? (
              <div className="text-center py-12 text-light/70">Loading users data...</div>
            ) : users.length === 0 ? (
              <div className="text-center py-12 text-light/70">No users found</div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/12">
                        <th className="text-left py-4 text-admin-accent"></th>
                        <th className="text-left py-4 text-admin-accent">User</th>
                        <th className="text-left py-4 text-admin-accent">Email</th>
                        <th className="text-left py-4 text-admin-accent">Balance</th>
                        <th className="text-left py-4 text-admin-accent">Status</th>
                        <th className="text-left py-4 text-admin-accent">Joined</th>
                        <th className="text-left py-4 text-admin-accent">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user._id} className="border-b border-white/12 hover:bg-white/5 transition-all">
                          <td className="py-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center text-darker font-bold">
                              {user.fullName?.charAt(0).toUpperCase() || 'U'}
                            </div>
                          </td>
                          <td className="py-4">
                            <div>
                              <div className="font-semibold text-light">{user.fullName}</div>
                              <div className="text-light/60 text-sm">@{user.userId}</div>
                            </div>
                          </td>
                          <td className="py-4 text-light">{user.email}</td>
                          <td className="py-4 text-light">Rs. {(user.walletBalance || 0).toFixed(2)}</td>
                          <td className="py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              user.status === 'Active' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                            }`}>
                              {user.status}
                            </span>
                          </td>
                          <td className="py-4 text-light/70 text-sm">
                            {new Date(user.joinedDate).toLocaleDateString()}
                          </td>
                          <td className="py-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => toggleUserStatus(user._id, user.status)}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                                  user.status === 'Active'
                                    ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                                    : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                                }`}
                              >
                                {user.status === 'Active' ? 'Block' : 'Unblock'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {pagination && (
                  <div className="flex justify-center gap-2 mt-6">
                    {pagination.hasPrev && (
                      <button
                        onClick={() => setCurrentPage(pagination.currentPage - 1)}
                        className="px-4 py-2 rounded-lg bg-white/8 text-light border border-white/12 hover:bg-white/12 transition-all"
                      >
                        Previous
                      </button>
                    )}
                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                      const page = pagination.currentPage - 2 + i;
                      if (page < 1 || page > pagination.totalPages) return null;
                      return (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`px-4 py-2 rounded-lg transition-all ${
                            page === pagination.currentPage
                              ? 'bg-gradient-admin text-darker font-semibold'
                              : 'bg-white/8 text-light border border-white/12 hover:bg-white/12'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    })}
                    {pagination.hasNext && (
                      <button
                        onClick={() => setCurrentPage(pagination.currentPage + 1)}
                        className="px-4 py-2 rounded-lg bg-white/8 text-light border border-white/12 hover:bg-white/12 transition-all"
                      >
                        Next
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </>
  );
};

export default AdminUsers;

