import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI, taskAPI } from '../utils/api';
import Navbar from '../components/Navbar';
import SuccessDialog from '../components/SuccessDialog';

const Tasks = () => {
  const { user, updateUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(null);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [successData, setSuccessData] = useState({ earnings: 0, newBalance: 0 });

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      navigate('/login');
      return;
    }
    loadTasks();
    if (user.completedTasks) {
      setCompletedTasks(user.completedTasks.map(id => id.toString()));
    }
  }, [user, authLoading, navigate]);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const result = await taskAPI.getAll();
      if (result.success) {
        const tasksData = Array.isArray(result.data) ? result.data : (result.data?.data || []);
        setTasks(tasksData);
      }
    } catch (error) {
      console.error('Failed to load tasks:', error);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const isTaskCompleted = (taskId) => {
    return completedTasks.includes(taskId.toString());
  };

  const truncateText = (text, maxLength = 32) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const completeTask = async (task) => {
    if (completing || isTaskCompleted(task._id)) return;
    
    if (task.taskLink) {
      window.open(task.taskLink, '_blank', 'noopener,noreferrer');
    }
    
    setCompleting(task._id);
    
    try {
      const result = await userAPI.completeTask(task._id);
      
      if (result.success) {
        const earnings = result.data.earnings || result.data.data?.earnings;
        const newBalance = result.data.newBalance || result.data.data?.newBalance;
        
        const taskIdStr = task._id.toString();
        const updatedCompletedTasks = [...completedTasks, taskIdStr];
        
        const updatedUser = { 
          ...user, 
          walletBalance: newBalance,
          tasksCompleted: (user.tasksCompleted || 0) + 1,
          completedTasks: [...(user.completedTasks || []), task._id]
        };
        
        updateUser(updatedUser);
        setCompletedTasks(updatedCompletedTasks);
        setCompleting(null);
        
        setSuccessData({ earnings, newBalance });
        setShowSuccessDialog(true);
      } else {
        alert('Error: ' + (result.message || 'Failed to complete task'));
        setCompleting(null);
      }
    } catch (error) {
      alert('Network error. Please try again.');
      setCompleting(null);
    }
  };

  return (
    <>
      <Navbar />
      <section className="pt-32 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 text-primary">Complete Tasks & Earn Rewards</h1>
          
          {authLoading || loading ? (
            <div className="text-center py-12">
              <div className="text-primary text-xl">Loading...</div>
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-light/60 text-lg">No tasks available at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tasks.map((task) => (
                <div key={task._id} className="glass-hover rounded-2xl p-8 text-center flex flex-col h-full">
                  <h3 className="text-2xl font-bold text-primary mb-4 line-clamp-2" title={task.title}>
                    {truncateText(task.title, 32)}
                  </h3>
                  <p className="text-light/80 mb-6 line-clamp-3 flex-grow" title={task.description}>
                    {truncateText(task.description, 32)}
                  </p>
                  <div className="bg-gradient-accent text-white px-6 py-3 rounded-full font-bold mb-6 inline-block">
                    Rs. {task.price}
                  </div>
                  <button
                    onClick={() => completeTask(task)}
                    disabled={completing !== null || isTaskCompleted(task._id)}
                    className="w-full bg-gradient-primary text-darker py-3 rounded-full font-semibold transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(0,245,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed mt-auto"
                  >
                    {isTaskCompleted(task._id) ? 'Already Completed' : completing === task._id ? 'Completing...' : 'Start Task'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <SuccessDialog
        isOpen={showSuccessDialog}
        onClose={() => setShowSuccessDialog(false)}
        title="Task Completed!"
        message="You have successfully completed the task"
        earnings={successData.earnings}
        newBalance={successData.newBalance}
      />
    </>
  );
};

export default Tasks;

