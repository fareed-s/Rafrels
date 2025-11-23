import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../utils/api';
import Navbar from '../../components/Navbar';
import Toast from '../../components/Toast';

const AdminVideos = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    videoLink: '',
    duration: 30,
    isActive: true
  });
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
    
    loadVideos();
  }, [user, authLoading, navigate]);

  const loadVideos = async () => {
    setLoading(true);
    try {
      const result = await adminAPI.getVideos();
      if (result.success) {
        const videosData = Array.isArray(result.data) ? result.data : (result.data?.data || []);
        setVideos(videosData);
      }
    } catch (error) {
      console.error('Videos load error:', error);
      setVideos([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      let result;
      if (editingVideo) {
        result = await adminAPI.updateVideo(editingVideo._id, formData);
      } else {
        result = await adminAPI.createVideo(formData);
      }
      
      if (result.success) {
        setToast({ isOpen: true, message: `Video ${editingVideo ? 'updated' : 'created'} successfully!`, type: 'success' });
        setShowModal(false);
        setEditingVideo(null);
        setFormData({ title: '', description: '', price: '', videoLink: '', duration: 30, isActive: true });
        loadVideos();
      } else {
        setToast({ isOpen: true, message: 'Failed: ' + result.message, type: 'error' });
      }
    } catch (error) {
      setToast({ isOpen: true, message: 'Failed to save video', type: 'error' });
    }
  };

  const handleEdit = (video) => {
    setEditingVideo(video);
    setFormData({
      title: video.title,
      description: video.description,
      price: video.price,
      videoLink: video.videoLink,
      duration: video.duration || 30,
      isActive: video.isActive
    });
    setShowModal(true);
  };

  const handleDelete = async (videoId) => {
    if (!confirm('Are you sure you want to delete this video?')) {
      return;
    }

    try {
      const result = await adminAPI.deleteVideo(videoId);
      if (result.success) {
        setToast({ isOpen: true, message: 'Video deleted successfully!', type: 'success' });
        loadVideos();
      } else {
        setToast({ isOpen: true, message: 'Failed to delete video: ' + result.message, type: 'error' });
      }
    } catch (error) {
      setToast({ isOpen: true, message: 'Failed to delete video', type: 'error' });
    }
  };

  const toggleActive = async (video) => {
    try {
      const result = await adminAPI.updateVideo(video._id, { isActive: !video.isActive });
      if (result.success) {
        setToast({ isOpen: true, message: `Video ${video.isActive ? 'deactivated' : 'activated'} successfully!`, type: 'success' });
        loadVideos();
      } else {
        setToast({ isOpen: true, message: 'Failed to update video status: ' + result.message, type: 'error' });
      }
    } catch (error) {
      setToast({ isOpen: true, message: 'Failed to update video status', type: 'error' });
    }
  };

  const truncateText = (text, maxLength = 32) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  if (authLoading || (loading && videos.length === 0)) {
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
            <Link to="/admin/videos" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-admin text-darker font-semibold">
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
              Videos Management
            </h1>
            <button
              onClick={() => {
                setEditingVideo(null);
                setFormData({ title: '', description: '', price: '', videoLink: '', duration: 30, isActive: true });
                setShowModal(true);
              }}
              className="btn-admin bg-gradient-admin text-darker font-semibold"
            >
              + Add Video
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <div key={video._id} className="glass-hover rounded-2xl p-6 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-admin-accent line-clamp-2 flex-1 mr-2" title={video.title}>
                    {truncateText(video.title, 32)}
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold flex-shrink-0 ${video.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {video.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-light/80 mb-4 text-sm line-clamp-2 flex-grow" title={video.description}>
                  {truncateText(video.description, 32)}
                </p>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-admin-accent font-bold">Rs. {video.price}</span>
                  <span className="text-light/60 text-sm">{video.duration}s</span>
                </div>
                <div className="mb-4">
                  <a href={video.videoLink} target="_blank" rel="noopener noreferrer" className="text-primary text-sm hover:underline break-all">
                    {video.videoLink.length > 40 ? video.videoLink.substring(0, 40) + '...' : video.videoLink}
                  </a>
                </div>
                <div className="flex gap-2 mt-auto">
                  <button
                    onClick={() => handleEdit(video)}
                    className="flex-1 btn-admin bg-white/8 text-light border border-white/12"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => toggleActive(video)}
                    className="flex-1 btn-admin bg-white/8 text-light border border-white/12"
                  >
                    {video.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleDelete(video._id)}
                    className="btn-admin bg-red-500/20 text-red-400 border border-red-500/30"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {videos.length === 0 && !loading && (
            <div className="text-center py-12">
              <p className="text-light/60 text-lg">No videos found. Add your first video!</p>
            </div>
          )}
        </main>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-3xl font-bold text-admin-accent mb-6">
              {editingVideo ? 'Edit Video' : 'Add New Video'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-light mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-white/5 border border-white/12 rounded-lg px-4 py-3 text-light focus:outline-none focus:border-admin-accent"
                  required
                />
              </div>
              <div>
                <label className="block text-light mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-white/5 border border-white/12 rounded-lg px-4 py-3 text-light focus:outline-none focus:border-admin-accent"
                  rows="3"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-light mb-2">Price (Rs.)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full bg-white/5 border border-white/12 rounded-lg px-4 py-3 text-light focus:outline-none focus:border-admin-accent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-light mb-2">Duration (seconds)</label>
                  <input
                    type="number"
                    value={formData.duration || ''}
                    onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 30 })}
                    className="w-full bg-white/5 border border-white/12 rounded-lg px-4 py-3 text-light focus:outline-none focus:border-admin-accent"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-light mb-2">Video Link</label>
                <input
                  type="url"
                  value={formData.videoLink}
                  onChange={(e) => setFormData({ ...formData, videoLink: e.target.value })}
                  className="w-full bg-white/5 border border-white/12 rounded-lg px-4 py-3 text-light focus:outline-none focus:border-admin-accent"
                  placeholder="https://example.com/video"
                  required
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4"
                />
                <label htmlFor="isActive" className="text-light">Active</label>
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 btn-admin bg-gradient-admin text-darker font-semibold"
                >
                  {editingVideo ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingVideo(null);
                    setFormData({ title: '', description: '', price: '', videoLink: '', duration: 30, isActive: true });
                  }}
                  className="flex-1 btn-admin bg-white/8 text-light border border-white/12"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Toast
        isOpen={toast.isOpen}
        onClose={() => setToast({ ...toast, isOpen: false })}
        message={toast.message}
        type={toast.type}
      />
    </>
  );
};

export default AdminVideos;

