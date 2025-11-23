import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI, videoAPI } from '../utils/api';
import Navbar from '../components/Navbar';
import SuccessDialog from '../components/SuccessDialog';

const Videos = () => {
  const { user, updateUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [watching, setWatching] = useState(null);
  const [completedVideos, setCompletedVideos] = useState([]);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [successData, setSuccessData] = useState({ earnings: 0, newBalance: 0 });

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      navigate('/login');
      return;
    }
    loadVideos();
    if (user.completedVideos) {
      setCompletedVideos(user.completedVideos.map(id => id.toString()));
    }
  }, [user, authLoading, navigate]);

  const loadVideos = async () => {
    setLoading(true);
    try {
      const result = await videoAPI.getAll();
      if (result.success) {
        const videosData = Array.isArray(result.data) ? result.data : (result.data?.data || []);
        setVideos(videosData);
      }
    } catch (error) {
      console.error('Failed to load videos:', error);
      setVideos([]);
    } finally {
      setLoading(false);
    }
  };

  const watchVideo = (video) => {
    if (watching || isVideoCompleted(video._id)) return;
    
    if (video.videoLink) {
      window.open(video.videoLink, '_blank', 'noopener,noreferrer');
    }
    
    setWatching(video._id);
    
    setTimeout(() => {
      completeVideo(video);
    }, (video.duration || 30) * 1000);
  };

  const isVideoCompleted = (videoId) => {
    return completedVideos.includes(videoId.toString());
  };

  const truncateText = (text, maxLength = 32) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const completeVideo = async (video) => {
    try {
      const result = await userAPI.watchVideo(video._id);
      
      if (result.success) {
        const earnings = result.data.earnings || result.data.data?.earnings;
        const newBalance = result.data.newBalance || result.data.data?.newBalance;
        
        const videoIdStr = video._id.toString();
        const updatedCompletedVideos = [...completedVideos, videoIdStr];
        
        const updatedUser = { 
          ...user, 
          walletBalance: newBalance, 
          videosWatched: (user.videosWatched || 0) + 1,
          completedVideos: [...(user.completedVideos || []), video._id]
        };
        
        updateUser(updatedUser);
        setCompletedVideos(updatedCompletedVideos);
        setWatching(null);
        
        setSuccessData({ earnings, newBalance });
        setShowSuccessDialog(true);
      } else {
        alert('Error: ' + (result.message || 'Failed to complete video'));
        setWatching(null);
      }
    } catch (error) {
      alert('Network error. Please try again.');
      setWatching(null);
    }
  };

  return (
    <>
      <Navbar />
      <section className="pt-32 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 text-primary">Watch Videos & Earn Money</h1>
          
          <div className="glass rounded-2xl p-6 mb-8 text-center">
            <p className="text-light">
              Watch videos and earn money | Videos Watched: <span className="text-primary font-bold">{user?.videosWatched || 0}</span>
            </p>
          </div>

          {authLoading || loading ? (
            <div className="text-center py-12">
              <div className="text-primary text-xl">Loading...</div>
            </div>
          ) : videos.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-light/60 text-lg">No videos available at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map((video) => (
                <div key={video._id} className="glass-hover rounded-2xl overflow-hidden flex flex-col h-full">
                  <div className="relative h-48 bg-gradient-to-br from-dark to-darker flex items-center justify-center flex-shrink-0">
                    <div className="text-5xl text-primary cursor-pointer">▶</div>
                  </div>
                  <div className="p-6 flex flex-col flex-grow">
                    <h3 className="text-xl font-bold text-primary mb-2 line-clamp-2" title={video.title}>
                      {truncateText(video.title, 32)}
                    </h3>
                    <p className="text-light/80 mb-4 line-clamp-2 flex-grow" title={video.description}>
                      {truncateText(video.description, 32)}
                    </p>
                    <p className="text-light/60 mb-4 text-sm">Watch {video.duration || 30} seconds to earn Rs. {video.price}</p>
                    <button
                      onClick={() => watchVideo(video)}
                      disabled={watching !== null || isVideoCompleted(video._id)}
                      className="w-full bg-gradient-primary text-darker py-3 rounded-lg font-semibold transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_5px_15px_rgba(0,245,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed mt-auto"
                    >
                      {isVideoCompleted(video._id) ? 'Already Watched' : watching === video._id ? 'Watching...' : 'Watch Now'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <SuccessDialog
        isOpen={showSuccessDialog}
        onClose={() => setShowSuccessDialog(false)}
        title="Congratulations!"
        message="You have successfully watched the video"
        earnings={successData.earnings}
        newBalance={successData.newBalance}
      />
    </>
  );
};

export default Videos;

