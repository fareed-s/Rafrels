import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../utils/api';
import Navbar from '../../components/Navbar';
import Toast from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';

const AdminApprovals = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ isOpen: false, message: '', type: 'success' });
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, userId: null, userName: '' });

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
    
    loadApprovals();
  }, [user, authLoading, navigate, currentPage]);

  const loadApprovals = async () => {
    setLoading(true);
    try {
      const result = await adminAPI.getPendingApprovals(currentPage, 10);
      if (result.success) {
        setUsers(result.data.users || []);
        setPagination(result.data.pagination);
      }
    } catch (error) {
      console.error('Approvals load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    setConfirmDialog({
      isOpen: true,
      userId,
      userName: users.find(u => u._id === userId)?.fullName || 'this user',
      type: 'info',
      title: 'Approve User',
      message: 'Are you sure you want to approve this user?',
      confirmText: 'Approve',
      action: 'approve'
    });
  };

  const handleReject = async (userId) => {
    const user = users.find(u => u._id === userId);
    setConfirmDialog({
      isOpen: true,
      userId,
      userName: user?.fullName || 'this user',
      type: 'danger',
      title: 'Reject User',
      message: `Are you sure you want to reject ${user?.fullName || 'this user'}? This will permanently delete their account and all associated data.`,
      confirmText: 'Reject & Delete',
      action: 'reject'
    });
  };

  const handleConfirmAction = async () => {
    const { userId, action } = confirmDialog;
    
    try {
      let result;
      if (action === 'approve') {
        result = await adminAPI.approveUser(userId);
        if (result.success) {
          setToast({ isOpen: true, message: 'User approved successfully!', type: 'success' });
          loadApprovals();
        } else {
          setToast({ isOpen: true, message: 'Failed to approve user: ' + result.message, type: 'error' });
        }
      } else if (action === 'reject') {
        result = await adminAPI.rejectUser(userId);
        if (result.success) {
          setToast({ isOpen: true, message: 'User rejected and removed successfully!', type: 'success' });
          loadApprovals();
        } else {
          setToast({ isOpen: true, message: 'Failed to reject user: ' + result.message, type: 'error' });
        }
      }
    } catch (error) {
      setToast({ isOpen: true, message: `Failed to ${action} user`, type: 'error' });
    }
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
            <Link to="/admin/users" className="flex items-center gap-3 px-4 py-3 rounded-lg text-light hover:bg-white/5 hover:text-admin-accent transition-all">
              <span>👥</span> Users Management
            </Link>
            <Link to="/admin/approvals" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-admin text-darker font-semibold">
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
              Pending Approvals
            </h1>
            <div className="text-light/60">
              {pagination && `${pagination.totalPending} pending requests`}
            </div>
          </div>

          {users.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-light/60 text-lg">No pending approval requests</p>
            </div>
          ) : (
            <div className="space-y-4">
              {users.map((pendingUser) => (
                <div key={pendingUser._id} className="glass-hover rounded-2xl p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-admin-accent mb-2">{pendingUser.fullName}</h3>
                      <p className="text-light/80 text-sm mb-1">Email: {pendingUser.email}</p>
                      {pendingUser.phone && (
                        <p className="text-light/80 text-sm mb-1">Phone: {pendingUser.phone}</p>
                      )}
                      <p className="text-light/60 text-xs">User ID: {pendingUser.userId}</p>
                      <p className="text-light/60 text-xs">Registered: {new Date(pendingUser.createdAt).toLocaleString()}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-500/20 text-yellow-400">
                      Pending
                    </span>
                  </div>

                  {pendingUser.paymentDetails && (
                    <div className="mb-4 p-4 bg-white/5 rounded-lg border border-white/12">
                      <h4 className="text-primary font-semibold mb-2">Payment Details:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                        <div>
                          <span className="text-light/60">Account Name:</span>
                          <p className="text-light font-medium">{pendingUser.paymentDetails.accountName || 'N/A'}</p>
                        </div>
                        <div>
                          <span className="text-light/60">Transaction ID:</span>
                          <p className="text-light font-medium">{pendingUser.paymentDetails.transactionId || 'N/A'}</p>
                        </div>
                        <div>
                          <span className="text-light/60">Account Type:</span>
                          <p className="text-light font-medium">{pendingUser.paymentDetails.accountType || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleApprove(pendingUser._id)}
                      className="flex-1 btn-admin bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30"
                    >
                      ✓ Approve
                    </button>
                    <button
                      onClick={() => handleReject(pendingUser._id)}
                      className="flex-1 btn-admin bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30"
                    >
                      ✗ Reject & Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={!pagination.hasPrev}
                className="btn-admin bg-white/8 text-light border border-white/12 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-light">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => p + 1)}
                disabled={!pagination.hasNext}
                className="btn-admin bg-white/8 text-light border border-white/12 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </main>
      </div>

      <Toast
        isOpen={toast.isOpen}
        onClose={() => setToast({ ...toast, isOpen: false })}
        message={toast.message}
        type={toast.type}
      />

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={handleConfirmAction}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        type={confirmDialog.type}
      />
    </>
  );
};

export default AdminApprovals;

