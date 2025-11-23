import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../utils/api';
import Navbar from '../../components/Navbar';
import ConfirmDialog from '../../components/ConfirmDialog';
import Toast from '../../components/Toast';

const AdminWithdrawals = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [withdrawals, setWithdrawals] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, withdrawalId: null, status: null, action: '' });
  const [toast, setToast] = useState({ isOpen: false, message: '', type: 'success' });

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
    
    loadWithdrawals();
  }, [user, authLoading, navigate, currentPage, statusFilter, search]);

  const loadWithdrawals = async () => {
    setLoading(true);
    try {
      const result = await adminAPI.getWithdrawals(currentPage, 10, statusFilter, search);
      if (result.success) {
        const data = result.data.data || result.data;
        setWithdrawals(data.withdrawals || []);
        setPagination(data.pagination);
      } else {
        const data = result.data || result;
        setWithdrawals(data.withdrawals || []);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error('Withdrawals load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProcessClick = (withdrawalId, status) => {
    const action = status === 'approved' ? 'approve' : 'reject';
    setConfirmDialog({
      isOpen: true,
      withdrawalId,
      status,
      action
    });
  };

  const processWithdrawal = async () => {
    const { withdrawalId, status } = confirmDialog;
    if (!withdrawalId || !status) return;

    setConfirmDialog({ isOpen: false, withdrawalId: null, status: null, action: '' });

    try {
      const result = await adminAPI.processWithdrawal(
        withdrawalId,
        status,
        `Processed by admin at ${new Date().toLocaleString()}`
      );

      if (result.success) {
        setToast({
          isOpen: true,
          message: `Withdrawal ${status} successfully!`,
          type: 'success'
        });
        loadWithdrawals();
      } else {
        setToast({
          isOpen: true,
          message: result.message || 'Failed to process withdrawal',
          type: 'error'
        });
      }
    } catch (error) {
      setToast({
        isOpen: true,
        message: 'Failed to process withdrawal',
        type: 'error'
      });
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    loadWithdrawals();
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
            <Link to="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-lg text-light hover:bg-white/5 hover:text-admin-accent transition-all">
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
            <Link to="/admin/withdrawals" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-admin text-darker font-semibold">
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
              Withdrawals Management
            </h1>
            <button className="btn-admin bg-white/8 text-light border border-white/12">
              📊 Analytics
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="glass-hover rounded-2xl p-6 flex items-center">
              <div className="text-4xl mr-4">💰</div>
              <div>
                <h3 className="text-2xl font-bold text-admin-accent mb-1">
                  {withdrawals.filter(w => w.status === 'approved').length}
                </h3>
                <p className="text-light/80 text-sm">Total Processed</p>
              </div>
            </div>
            <div className="glass-hover rounded-2xl p-6 flex items-center">
              <div className="text-4xl mr-4">⏳</div>
              <div>
                <h3 className="text-2xl font-bold text-admin-accent mb-1">
                  {withdrawals.filter(w => w.status === 'pending').length}
                </h3>
                <p className="text-light/80 text-sm">Pending Requests</p>
              </div>
            </div>
            <div className="glass-hover rounded-2xl p-6 flex items-center">
              <div className="text-4xl mr-4">✅</div>
              <div>
                <h3 className="text-2xl font-bold text-admin-accent mb-1">
                  {withdrawals.filter(w => w.status === 'approved' && new Date(w.requestedDate).toDateString() === new Date().toDateString()).length}
                </h3>
                <p className="text-light/80 text-sm">Completed Today</p>
              </div>
            </div>
            <div className="glass-hover rounded-2xl p-6 flex items-center">
              <div className="text-4xl mr-4">❌</div>
              <div>
                <h3 className="text-2xl font-bold text-admin-accent mb-1">
                  {withdrawals.filter(w => w.status === 'rejected' && new Date(w.requestedDate).toDateString() === new Date().toDateString()).length}
                </h3>
                <p className="text-light/80 text-sm">Rejected Today</p>
              </div>
            </div>
          </div>

          <div className="glass-hover rounded-2xl p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <h2 className="text-2xl font-bold text-admin-accent">Withdrawal Requests</h2>
              <div className="flex gap-2 flex-wrap">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-4 py-2 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light focus:outline-none focus:border-admin-accent"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
                <form onSubmit={handleSearch} className="flex gap-2">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by user..."
                    className="px-4 py-2 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light focus:outline-none focus:border-admin-accent"
                  />
                  <button type="submit" className="btn-admin px-4">Search</button>
                </form>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12 text-light/70">Loading withdrawals data...</div>
            ) : withdrawals.length === 0 ? (
              <div className="text-center py-12 text-light/70">No withdrawals found</div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/12">
                        <th className="text-left py-4 text-admin-accent"></th>
                        <th className="text-left py-4 text-admin-accent">User</th>
                        <th className="text-left py-4 text-admin-accent">Amount</th>
                        <th className="text-left py-4 text-admin-accent">Account Type</th>
                        <th className="text-left py-4 text-admin-accent">Bank Name</th>
                        <th className="text-left py-4 text-admin-accent">Account Number</th>
                        <th className="text-left py-4 text-admin-accent">Status</th>
                        <th className="text-left py-4 text-admin-accent">Requested</th>
                        <th className="text-left py-4 text-admin-accent">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {withdrawals.map((withdrawal) => (
                        <tr key={withdrawal._id} className="border-b border-white/12 hover:bg-white/5 transition-all">
                          <td className="py-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center text-darker font-bold">
                              {withdrawal.user?.name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                          </td>
                          <td className="py-4">
                            <div>
                              <div className="font-semibold text-light">{withdrawal.user?.name}</div>
                              <div className="text-light/60 text-sm">{withdrawal.user?.email}</div>
                            </div>
                          </td>
                          <td className="py-4 text-light font-semibold">Rs. {(withdrawal.amount || 0).toFixed(2)}</td>
                          <td className="py-4">
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary/20 text-primary">
                              {withdrawal.accountType || withdrawal.method || 'N/A'}
                            </span>
                          </td>
                          <td className="py-4 text-light/80 text-sm">
                            {withdrawal.bankName || 'N/A'}
                          </td>
                          <td className="py-4 text-light/80 text-sm font-mono">
                            {withdrawal.accountNumber || 'N/A'}
                          </td>
                          <td className="py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              withdrawal.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                              withdrawal.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-red-500/20 text-red-400'
                            }`}>
                              {withdrawal.status}
                            </span>
                          </td>
                          <td className="py-4 text-light/70 text-sm">
                            {new Date(withdrawal.requestedDate).toLocaleDateString()}
                          </td>
                          <td className="py-4">
                            {withdrawal.status === 'pending' ? (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleProcessClick(withdrawal._id, 'approved')}
                                  className="px-4 py-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-all text-sm font-semibold"
                                >
                                  ✓ Approve
                                </button>
                                <button
                                  onClick={() => handleProcessClick(withdrawal._id, 'rejected')}
                                  className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all text-sm font-semibold"
                                >
                                  ✗ Reject
                                </button>
                              </div>
                            ) : (
                              <button className="px-4 py-2 rounded-lg bg-white/8 text-light hover:bg-white/12 transition-all text-sm font-semibold">
                                View
                              </button>
                            )}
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

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, withdrawalId: null, status: null, action: '' })}
        onConfirm={processWithdrawal}
        type={confirmDialog.status === 'rejected' ? 'danger' : 'warning'}
        title={confirmDialog.status === 'approved' ? 'Approve Withdrawal?' : 'Reject Withdrawal?'}
        message={confirmDialog.status === 'approved' 
          ? 'Are you sure you want to approve this withdrawal request? The amount will be processed.'
          : 'Are you sure you want to reject this withdrawal request? The amount will be returned to the user\'s wallet.'}
        confirmText={confirmDialog.status === 'approved' ? 'Approve' : 'Reject'}
        cancelText="Cancel"
      />

      <Toast
        isOpen={toast.isOpen}
        onClose={() => setToast({ ...toast, isOpen: false })}
        message={toast.message}
        type={toast.type}
      />
    </>
  );
};

export default AdminWithdrawals;

