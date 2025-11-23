import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../utils/api';
import Navbar from '../../components/Navbar';
import Toast from '../../components/Toast';

const AdminTasks = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    taskLink: '',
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
    
    loadTasks();
  }, [user, authLoading, navigate]);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const result = await adminAPI.getTasks();
      if (result.success) {
        const tasksData = Array.isArray(result.data) ? result.data : (result.data?.data || []);
        setTasks(tasksData);
      }
    } catch (error) {
      console.error('Tasks load error:', error);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      let result;
      if (editingTask) {
        result = await adminAPI.updateTask(editingTask._id, formData);
      } else {
        result = await adminAPI.createTask(formData);
      }
      
      if (result.success) {
        setToast({ isOpen: true, message: `Task ${editingTask ? 'updated' : 'created'} successfully!`, type: 'success' });
        setShowModal(false);
        setEditingTask(null);
        setFormData({ title: '', description: '', price: '', taskLink: '', isActive: true });
        loadTasks();
      } else {
        setToast({ isOpen: true, message: 'Failed: ' + result.message, type: 'error' });
      }
    } catch (error) {
      setToast({ isOpen: true, message: 'Failed to save task', type: 'error' });
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      price: task.price,
      taskLink: task.taskLink,
      isActive: task.isActive
    });
    setShowModal(true);
  };

  const handleDelete = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      const result = await adminAPI.deleteTask(taskId);
      if (result.success) {
        setToast({ isOpen: true, message: 'Task deleted successfully!', type: 'success' });
        loadTasks();
      } else {
        setToast({ isOpen: true, message: 'Failed to delete task: ' + result.message, type: 'error' });
      }
    } catch (error) {
      setToast({ isOpen: true, message: 'Failed to delete task', type: 'error' });
    }
  };

  const toggleActive = async (task) => {
    try {
      const result = await adminAPI.updateTask(task._id, { isActive: !task.isActive });
      if (result.success) {
        setToast({ isOpen: true, message: `Task ${task.isActive ? 'deactivated' : 'activated'} successfully!`, type: 'success' });
        loadTasks();
      } else {
        setToast({ isOpen: true, message: 'Failed to update task status: ' + result.message, type: 'error' });
      }
    } catch (error) {
      setToast({ isOpen: true, message: 'Failed to update task status', type: 'error' });
    }
  };

  const truncateText = (text, maxLength = 32) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  if (authLoading || (loading && tasks.length === 0)) {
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
            <Link to="/admin/tasks" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-admin text-darker font-semibold">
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
              Tasks Management
            </h1>
            <button
              onClick={() => {
                setEditingTask(null);
                setFormData({ title: '', description: '', price: '', taskLink: '', isActive: true });
                setShowModal(true);
              }}
              className="btn-admin bg-gradient-admin text-darker font-semibold"
            >
              + Add Task
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task) => (
              <div key={task._id} className="glass-hover rounded-2xl p-6 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-admin-accent line-clamp-2 flex-1 mr-2" title={task.title}>
                    {truncateText(task.title, 32)}
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold flex-shrink-0 ${task.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {task.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-light/80 mb-4 text-sm line-clamp-2 flex-grow" title={task.description}>
                  {truncateText(task.description, 32)}
                </p>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-admin-accent font-bold">Rs. {task.price}</span>
                </div>
                <div className="mb-4">
                  <a href={task.taskLink} target="_blank" rel="noopener noreferrer" className="text-primary text-sm hover:underline break-all">
                    {task.taskLink.length > 40 ? task.taskLink.substring(0, 40) + '...' : task.taskLink}
                  </a>
                </div>
                <div className="flex gap-2 mt-auto">
                  <button
                    onClick={() => handleEdit(task)}
                    className="flex-1 btn-admin bg-white/8 text-light border border-white/12"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => toggleActive(task)}
                    className="flex-1 btn-admin bg-white/8 text-light border border-white/12"
                  >
                    {task.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleDelete(task._id)}
                    className="btn-admin bg-red-500/20 text-red-400 border border-red-500/30"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {tasks.length === 0 && !loading && (
            <div className="text-center py-12">
              <p className="text-light/60 text-lg">No tasks found. Add your first task!</p>
            </div>
          )}
        </main>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-3xl font-bold text-admin-accent mb-6">
              {editingTask ? 'Edit Task' : 'Add New Task'}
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
                <label className="block text-light mb-2">Task Link</label>
                <input
                  type="url"
                  value={formData.taskLink}
                  onChange={(e) => setFormData({ ...formData, taskLink: e.target.value })}
                  className="w-full bg-white/5 border border-white/12 rounded-lg px-4 py-3 text-light focus:outline-none focus:border-admin-accent"
                  placeholder="https://example.com/task"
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
                  {editingTask ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingTask(null);
                    setFormData({ title: '', description: '', price: '', taskLink: '', isActive: true });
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

export default AdminTasks;

