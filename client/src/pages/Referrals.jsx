import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { referralAPI } from '../utils/api';
import Navbar from '../components/Navbar';

const Referrals = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalReferrals: 0, totalEarnings: 0 });
  const [referralId, setReferralId] = useState('');
  const [referrals, setReferrals] = useState([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      navigate('/login');
      return;
    }
    loadReferralData();
  }, [user, authLoading, navigate]);

  const loadReferralData = async () => {
    try {
      const statsResult = await referralAPI.getStats();
      const idResult = await referralAPI.getReferralId();
      const historyResult = await referralAPI.getHistory();
      
      if (statsResult.success) {
        const statsData = statsResult.data.data || statsResult.data;
        setStats(statsData);
      }
      if (idResult.success && idResult.data) {
        let idData = idResult.data;
        if (idData.data) {
          idData = idData.data;
        }
        if (idData.referralId) {
          setReferralId(idData.referralId);
        }
      }
      if (historyResult.success) {
        const historyData = historyResult.data.data || historyResult.data;
        setReferrals(Array.isArray(historyData) ? historyData : []);
      }
    } catch (error) {
      console.error('Referral data load error:', error);
    }
  };

  const copyId = () => {
    navigator.clipboard.writeText(referralId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <Navbar />
      <section className="pt-32 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 text-primary">Refer Friends & Earn Commission</h1>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
            <div className="stat-card">
              <h3 className="text-4xl font-bold text-primary mb-2">{stats.totalReferrals || 0}</h3>
              <p className="text-light/80">Total Referrals</p>
            </div>
            <div className="stat-card">
              <h3 className="text-4xl font-bold text-primary mb-2">Rs. {stats.totalEarnings || 0}</h3>
              <p className="text-light/80">Referral Earnings</p>
            </div>
            <div className="stat-card">
              <h3 className="text-4xl font-bold text-primary mb-2">20%</h3>
              <p className="text-light/80">Commission Rate</p>
            </div>
          </div>

          <div className="glass-hover rounded-2xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-primary mb-6">Your Referral ID</h2>
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
              <input
                type="text"
                value={referralId}
                readOnly
                className="flex-1 px-4 py-3 rounded-lg bg-[rgba(13,27,42,0.5)] border border-white/12 text-light text-center text-xl font-bold"
              />
              <button
                onClick={copyId}
                className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                  copied 
                    ? 'bg-green-500 text-white' 
                    : 'bg-gradient-primary text-darker hover:-translate-y-1 hover:shadow-[0_5px_15px_rgba(0,245,255,0.4)]'
                }`}
              >
                {copied ? 'Copied!' : 'Copy ID'}
              </button>
            </div>
            <p className="text-light/70">Share your Referral ID with friends. When they register using your ID, you'll earn 20% commission on all their earnings!</p>
          </div>

          <div className="glass-hover rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-primary mb-6">Your Referrals</h2>
            {referrals.length > 0 ? (
              <div className="space-y-4">
                {referrals.map((ref, index) => {
                  const referee = ref.refereeId || ref;
                  const commission = ref.commissionAmount || ref.commission || 0;
                  return (
                    <div key={index} className="flex justify-between items-center py-4 border-b border-white/12 hover:bg-white/5 px-4 rounded-lg transition-all">
                      <div>
                        <span className="text-light font-medium">{referee.fullName || referee.name || 'Unknown'}</span>
                        {referee.email && <span className="text-light/60 text-sm ml-2">({referee.email})</span>}
                      </div>
                      <span className="text-primary font-semibold">Rs. {commission.toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-light/70">No referrals yet. Share your referral link to start earning!</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default Referrals;

