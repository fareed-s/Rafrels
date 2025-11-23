import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../utils/api';
import Navbar from '../components/Navbar';
import PaymentDialog from '../components/PaymentDialog';
import SuccessDialog from '../components/SuccessDialog';

const Register = () => {
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    password: '',
    confirmPassword: '',
    referralId: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [registeredUser, setRegisteredUser] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.fullname || !formData.email || !formData.password) {
      setError('Please fill all required fields.');
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Password and Confirm Password do not match.');
      setLoading(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address.');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      setLoading(false);
      return;
    }

    setShowPaymentDialog(true);
    setLoading(false);
  };

  const handlePaymentSubmit = async (paymentData) => {
    setLoading(true);
    setError('');
    try {
      const result = await authAPI.signup({
        fullName: formData.fullname,
        email: formData.email,
        password: formData.password,
        referralId: formData.referralId || undefined,
        paymentDetails: paymentData
      });
      
      if (result.success) {
        setShowPaymentDialog(false);
        setShowSuccessDialog(true);
        setFormData({ fullname: '', email: '', password: '', confirmPassword: '', referralId: '' });
      } else {
        setError(result.message || 'Failed to submit payment details');
        setShowPaymentDialog(false);
      }
    } catch (error) {
      setError('Network error. Please check if backend is running.');
      setShowPaymentDialog(false);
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
          <h2 className="text-3xl font-bold text-primary text-center mb-8">Create Account</h2>
          
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-primary font-medium mb-2">Full Name</label>
              <input
                type="text"
                name="fullname"
                value={formData.fullname}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light focus:outline-none focus:border-primary focus:shadow-[0_0_15px_rgba(0,245,255,0.3)] transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-primary font-medium mb-2">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light focus:outline-none focus:border-primary focus:shadow-[0_0_15px_rgba(0,245,255,0.3)] transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-primary font-medium mb-2">Referral ID (Optional)</label>
              <input
                type="text"
                name="referralId"
                value={formData.referralId}
                onChange={handleChange}
                placeholder="Enter the Referral ID of the user who referred you"
                className="w-full px-4 py-3 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light focus:outline-none focus:border-primary focus:shadow-[0_0_15px_rgba(0,245,255,0.3)] transition-all"
              />
            </div>
            <div>
              <label className="block text-primary font-medium mb-2">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light focus:outline-none focus:border-primary focus:shadow-[0_0_15px_rgba(0,245,255,0.3)] transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-primary font-medium mb-2">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light focus:outline-none focus:border-primary focus:shadow-[0_0_15px_rgba(0,245,255,0.3)] transition-all"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-primary text-darker py-4 rounded-lg font-semibold text-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(0,245,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Registering...' : 'Register'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-light/70">
              Already have an account?{' '}
              <Link to="/login" className="text-primary font-medium hover:text-primary/80 transition-colors">
                Login here
              </Link>
            </p>
          </div>
        </div>
      </div>

      <PaymentDialog
        isOpen={showPaymentDialog}
        onClose={() => {
          setShowPaymentDialog(false);
          setError('Registration cancelled. Please complete payment details to register.');
        }}
        onSubmit={handlePaymentSubmit}
      />

      <SuccessDialog
        isOpen={showSuccessDialog}
        onClose={() => {
          setShowSuccessDialog(false);
          navigate('/login');
        }}
        title="Registration Successful!"
        message="Your account has been created and is pending admin approval. You will be able to login once your account is approved."
      />
    </>
  );
};

export default Register;

