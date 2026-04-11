import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BottomNav from '../components/BottomNav';

const AppLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-textBase font-sans pb-[68px] md:pb-0">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
};

export default AppLayout;
