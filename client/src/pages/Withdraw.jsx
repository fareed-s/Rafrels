import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { paymentAPI } from '../utils/api';
import Navbar from '../components/Navbar';
import Toast from '../components/Toast';
import SuccessDialog from '../components/SuccessDialog';

const Withdraw = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    amount: '',
    accountType: '',
    bankName: '',
    accountNumber: ''
  });
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ isOpen: false, message: '', type: 'success' });
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      navigate('/login');
      return;
    }
    loadWithdrawalHistory();
  }, [user, authLoading, navigate]);

  const loadWithdrawalHistory = async () => {
    try {
      const result = await paymentAPI.getWithdrawalHistory();
      if (result.success) {
        const historyData = result.data.data || result.data;
        setWithdrawals(historyData.withdrawals || historyData || []);
      }
    } catch (error) {
      console.error('Withdrawal history load error:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.accountType) {
      setToast({ isOpen: true, message: 'Please select account type', type: 'error' });
      setLoading(false);
      return;
    }

    if (!formData.accountNumber) {
      setToast({ isOpen: true, message: 'Please enter account number', type: 'error' });
      setLoading(false);
      return;
    }

    if (parseFloat(formData.amount) < 1000) {
      setToast({ isOpen: true, message: 'Minimum withdrawal amount is Rs. 1000', type: 'error' });
      setLoading(false);
      return;
    }

    try {
      const result = await paymentAPI.requestWithdrawal(
        parseFloat(formData.amount),
        formData.accountType,
        formData.accountType,
        formData.bankName || '',
        formData.accountNumber
      );

      if (result.success) {
        setShowSuccessDialog(true);
        setFormData({ amount: '', accountType: '', bankName: '', accountNumber: '' });
        loadWithdrawalHistory();
      } else {
        setToast({ isOpen: true, message: result.message || 'Failed to submit withdrawal request', type: 'error' });
      }
    } catch (error) {
      setToast({ isOpen: true, message: 'Network error. Please try again.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const balance = user?.walletBalance || 0;

  return (
    <>
      <Navbar />
      <section className="pt-32 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 text-primary">Withdraw Your Earnings</h1>
          
          <div className="glass-hover rounded-2xl p-8 mb-8 text-center">
            <h2 className="text-2xl font-bold text-primary mb-2">
              Available Balance: Rs. {balance.toFixed(2)}
            </h2>
            <p className="text-light/70">Minimum withdrawal: Rs. 1000.00</p>
          </div>

          <div className="glass-hover rounded-2xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-primary mb-6">Withdrawal Request</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-primary font-medium mb-2">Account Type</label>
                <select
                  value={formData.accountType}
                  onChange={(e) => setFormData({ ...formData, accountType: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light focus:outline-none focus:border-primary focus:shadow-[0_0_10px_rgba(0,245,255,0.3)] transition-all h-[48px]"
                  required
                >
                  <option value="">Select account type</option>
                  <option value="Mobile Wallet">Mobile Wallet</option>
                  <option value="Bank Account">Bank Account</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {formData.accountType === 'Bank Account' && (
                <div>
                  <label className="block text-primary font-medium mb-2">Bank Name</label>
                  <input
                    type="text"
                    value={formData.bankName}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light focus:outline-none focus:border-primary focus:shadow-[0_0_10px_rgba(0,245,255,0.3)] transition-all h-[48px]"
                    placeholder="Enter bank name"
                  />
                </div>
              )}

              <div>
                <label className="block text-primary font-medium mb-2">Account Number</label>
                <input
                  type="text"
                  value={formData.accountNumber}
                  onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light focus:outline-none focus:border-primary focus:shadow-[0_0_10px_rgba(0,245,255,0.3)] transition-all h-[48px]"
                  placeholder={formData.accountType === 'Bank Account' ? 'Enter bank account number' : 'Enter account number or phone number'}
                  required
                />
              </div>

              <div>
                <label className="block text-primary font-medium mb-2">Amount (Rs.)</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  min="1000"
                  max={balance}
                  step="0.01"
                  className="w-full px-4 py-3 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light focus:outline-none focus:border-primary focus:shadow-[0_0_10px_rgba(0,245,255,0.3)] transition-all h-[48px]"
                  placeholder={`Min: Rs. 1000, Max: Rs. ${balance.toFixed(2)}`}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-primary text-darker py-4 rounded-full font-semibold text-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(0,245,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Processing...' : 'Request Withdrawal'}
              </button>
            </form>
          </div>

          <div className="glass-hover rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-primary mb-6">Withdrawal History</h2>
            {withdrawals.length > 0 ? (
              <div className="space-y-4">
                {withdrawals.map((wd, index) => (
                  <div key={index} className="p-4 border border-white/12 rounded-lg hover:bg-white/5 transition-all">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-2">
                      <div>
                        <span className="text-light/60 text-sm">Date</span>
                        <p className="text-light">{new Date(wd.createdAt || wd.requestedDate).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <span className="text-light/60 text-sm">Method</span>
                        <p className="text-light">{wd.method}</p>
                      </div>
                      <div>
                        <span className="text-light/60 text-sm">Amount</span>
                        <p className="text-light font-semibold">Rs. {wd.amount}</p>
                      </div>
                      <div>
                        <span className="text-light/60 text-sm">Status</span>
                        <p className={`font-bold ${
                          wd.status === 'approved' || wd.status === 'completed' ? 'text-green-400' : 
                          wd.status === 'pending' ? 'text-yellow-400' : 
                          'text-red-400'
                        }`}>
                          {wd.status === 'approved' ? 'Approved' : wd.status === 'pending' ? 'Pending' : 'Rejected'}
                        </p>
                      </div>
                    </div>
                    {wd.status === 'pending' && (
                      <div className="mt-3 p-3 bg-yellow-500/20 border border-yellow-500/50 rounded-lg">
                        <p className="text-yellow-400 text-sm">Your withdrawal request should be approved within 2 working days</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-light/70">No withdrawal history found</p>
            )}
          </div>
        </div>
      </section>

      <Toast
        isOpen={toast.isOpen}
        onClose={() => setToast({ ...toast, isOpen: false })}
        message={toast.message}
        type={toast.type}
      />

      <SuccessDialog
        isOpen={showSuccessDialog}
        onClose={() => setShowSuccessDialog(false)}
        title="Withdrawal Request Submitted!"
        message="Your withdrawal request has been submitted successfully. Your request will be approved within 2 working days."
      />
    </>
  );
};

export default Withdraw;

