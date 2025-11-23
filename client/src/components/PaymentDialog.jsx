import { useState, useEffect } from 'react';
import { configAPI } from '../utils/api';

const PaymentDialog = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    accountName: '',
    transactionId: '',
    accountType: ''
  });
  const [accountDetails, setAccountDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadAccountDetails();
    }
  }, [isOpen]);

  const loadAccountDetails = async () => {
    setLoading(true);
    try {
      const result = await configAPI.getAdminAccountDetails();
      
      if (result.success && result.data) {
        let accountData = result.data;
        
        if (result.data.data) {
          accountData = result.data.data;
        } else if (result.data.success && result.data.data) {
          accountData = result.data.data;
        }
        
        if (accountData && (accountData.accountName || accountData.accountNumber)) {
          setAccountDetails(accountData);
        } else {
          setAccountDetails(null);
        }
      } else {
        setAccountDetails(null);
      }
    } catch (error) {
      console.error('Error loading account details:', error);
      setAccountDetails(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!formData.accountName || !formData.transactionId || !formData.accountType) {
      setError('Please fill all payment details');
      return;
    }

    onSubmit(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-fade-in">
        <h2 className="text-3xl font-bold text-primary mb-6 text-center">
          Payment Information Required
        </h2>

        <div className="mb-6 p-4 bg-blue-500/20 border border-blue-500/50 rounded-lg">
          <h3 className="text-lg font-semibold text-primary mb-3">Account Details:</h3>
          {loading ? (
            <p className="text-light/80">Loading account details...</p>
          ) : accountDetails && (accountDetails.accountName || accountDetails.accountNumber) ? (
            <div className="space-y-2 text-light">
              {accountDetails.accountName && (
                <p><span className="font-semibold">Account Name:</span> {accountDetails.accountName}</p>
              )}
              {accountDetails.accountNumber && (
                <p><span className="font-semibold">Account Number:</span> {accountDetails.accountNumber}</p>
              )}
              {accountDetails.accountType && (
                <p><span className="font-semibold">Account Type:</span> {accountDetails.accountType}</p>
              )}
              {accountDetails.bankName && (
                <p><span className="font-semibold">Bank Name:</span> {accountDetails.bankName}</p>
              )}
            </div>
          ) : (
            <p className="text-light/80">Please contact admin for account details</p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-light mb-2">Your Account Name</label>
            <input
              type="text"
              value={formData.accountName}
              onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
              className="w-full bg-white/5 border border-white/12 rounded-lg px-4 py-3 text-light focus:outline-none focus:border-primary"
              placeholder="Enter the account name you used for payment"
              required
            />
          </div>

          <div>
            <label className="block text-light mb-2">Transaction ID</label>
            <input
              type="text"
              value={formData.transactionId}
              onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
              className="w-full bg-white/5 border border-white/12 rounded-lg px-4 py-3 text-light focus:outline-none focus:border-primary"
              placeholder="Enter your transaction ID"
              required
            />
          </div>

          <div>
            <label className="block text-light mb-2">Account Type</label>
            <select
              value={formData.accountType}
              onChange={(e) => setFormData({ ...formData, accountType: e.target.value })}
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

          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              className="flex-1 bg-gradient-primary text-darker py-3 rounded-lg font-semibold transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_5px_15px_rgba(0,245,255,0.4)]"
            >
              Submit Payment Details
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-white/8 text-light border border-white/12 py-3 rounded-lg font-semibold transition-all duration-300 hover:bg-white/12"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentDialog;

