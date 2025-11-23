import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../utils/api';
import Navbar from '../../components/Navbar';
import Toast from '../../components/Toast';

const AdminSettings = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    accountName: '',
    accountNumber: '',
    accountType: '',
    bankName: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
    
    loadAccountDetails();
  }, [user, authLoading, navigate]);

  const loadAccountDetails = async () => {
    setLoading(true);
    try {
      const result = await adminAPI.getAdminAccountDetails();
      if (result.success && result.data) {
        let accountData = result.data;
        
        if (result.data.data) {
          accountData = result.data.data;
        }
        
        setFormData({
          accountName: accountData.accountName || '',
          accountNumber: accountData.accountNumber || '',
          accountType: accountData.accountType || '',
          bankName: accountData.bankName || ''
        });
      }
    } catch (error) {
      console.error('Error loading account details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const result = await adminAPI.updateAdminAccountDetails(formData);
      if (result.success) {
        setToast({ isOpen: true, message: 'Account details updated successfully!', type: 'success' });
      } else {
        setToast({ isOpen: true, message: 'Failed to update account details: ' + result.message, type: 'error' });
      }
    } catch (error) {
      setToast({ isOpen: true, message: 'Failed to update account details', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (authLoading || loading) {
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
            <Link to="/admin/settings" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-admin text-darker font-semibold">
              <span>⚙️</span> Settings
            </Link>
          </nav>
        </aside>

        <main className="flex-1 ml-64 p-8">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-admin-accent to-[#d97706] bg-clip-text text-transparent mb-8">
              Account Details Settings
            </h1>

            <div className="glass rounded-2xl p-8">
              <p className="text-light/70 mb-6">
                Configure the account details that will be displayed to users during registration. 
                Users will see these details when submitting their payment information.
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-light font-medium mb-2">Account Name *</label>
                  <input
                    type="text"
                    name="accountName"
                    value={formData.accountName}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/12 rounded-lg px-4 py-3 text-light focus:outline-none focus:border-primary"
                    placeholder="Enter account holder name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-light font-medium mb-2">Account Number *</label>
                  <input
                    type="text"
                    name="accountNumber"
                    value={formData.accountNumber}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/12 rounded-lg px-4 py-3 text-light focus:outline-none focus:border-primary"
                    placeholder="Enter account number"
                    required
                  />
                </div>

                <div>
                  <label className="block text-light font-medium mb-2">Account Type *</label>
                  <select
                    name="accountType"
                    value={formData.accountType}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/12 rounded-lg px-4 py-3 text-light focus:outline-none focus:border-primary"
                    required
                  >
                    <option value="">Select account type</option>
                    <option value="JazzCash">JazzCash</option>
                    <option value="EasyPaisa">EasyPaisa</option>
                    <option value="Bank Account">Bank Account</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-light font-medium mb-2">Bank Name (Optional)</label>
                  <input
                    type="text"
                    name="bankName"
                    value={formData.bankName}
                    onChange={handleChange}
                    className="w-full bg-white/5 border border-white/12 rounded-lg px-4 py-3 text-light focus:outline-none focus:border-primary"
                    placeholder="Enter bank name (if applicable)"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 btn-admin bg-gradient-admin text-darker font-semibold disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Account Details'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>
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

export default AdminSettings;

