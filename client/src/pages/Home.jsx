import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const Home = () => {
  return (
    <>
      <Navbar />
      <section className="relative pt-32 pb-24 text-center overflow-hidden">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent animate-pulse">
            Earn Money Watching Videos
          </h1>
          <p className="text-xl md:text-2xl mb-10 opacity-90 max-w-2xl mx-auto">
            Join thousands of users earning daily with DribZap
          </p>
          <Link to="/register" className="btn-primary inline-block">
            Start Earning Now
          </Link>
        </div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-hover rounded-3xl p-8 text-center">
              <h3 className="text-primary text-2xl mb-4">Watch Videos</h3>
              <p className="text-light/80">Earn money by watching short videos and ads</p>
            </div>
            <div className="glass-hover rounded-3xl p-8 text-center">
              <h3 className="text-primary text-2xl mb-4">Complete Tasks</h3>
              <p className="text-light/80">Complete simple tasks and earn rewards</p>
            </div>
            <div className="glass-hover rounded-3xl p-8 text-center">
              <h3 className="text-primary text-2xl mb-4">Refer Friends</h3>
              <p className="text-light/80">Earn commission by referring your friends</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;

