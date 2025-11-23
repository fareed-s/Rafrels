import { useEffect } from 'react';

const SuccessDialog = ({ isOpen, onClose, title, message, earnings, newBalance }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass rounded-2xl p-8 max-w-md w-full transform transition-all animate-fade-in">
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
            {title || 'Congratulations!'}
          </h2>
        </div>

        <div className="space-y-4 mb-6">
          {message && (
            <p className="text-light text-center text-lg">
              {message}
            </p>
          )}
          
          {earnings !== undefined && (
            <div className="glass rounded-xl p-4 text-center">
              <p className="text-light/80 text-sm mb-1">You Earned</p>
              <p className="text-3xl font-bold text-primary">
                Rs. {earnings.toFixed(2)}
              </p>
            </div>
          )}

          {newBalance !== undefined && (
            <div className="glass rounded-xl p-4 text-center">
              <p className="text-light/80 text-sm mb-1">New Balance</p>
              <p className="text-2xl font-bold text-secondary">
                Rs. {newBalance.toFixed(2)}
              </p>
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          className="w-full bg-gradient-primary text-darker py-3 rounded-lg font-semibold transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_5px_15px_rgba(0,245,255,0.4)]"
        >
          Awesome!
        </button>
      </div>
    </div>
  );
};

export default SuccessDialog;

