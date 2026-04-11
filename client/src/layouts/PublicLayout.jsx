import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BottomNav from '../components/BottomNav';

const PublicLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-textBase font-sans pb-[68px] md:pb-0">
      <div className="hidden md:block">
        <Navbar />
      </div>
      <main className="flex-grow">
        <Outlet />
      </main>
      <footer className="hidden md:flex bg-secondary text-white/50 py-10 mt-auto border-t border-white/10 flex-col items-center">
        <div className="container mx-auto px-4 flex flex-col items-center">
          <span className="text-2xl font-serif text-white mb-2 italic">RecipeCraft</span>
          <p className="text-sm">Wholesome, organic cooking for the modern lifestyle.</p>
          <div className="w-10 h-px bg-white/20 my-5" />
          <p className="text-xs">© {new Date().getFullYear()} RecipeCraft. All rights reserved.</p>
        </div>
      </footer>
      <BottomNav />
    </div>
  );
};

export default PublicLayout;
