import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import BottomNav from '../components/BottomNav';
import { HiOutlineArrowUpRight } from 'react-icons/hi2';

const PublicLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-brand-charcoal font-sans pb-[100px] md:pb-0">
      <div className="hidden md:block">
        <Navbar />
      </div>
      <main className="flex-grow">
        <Outlet />
      </main>
      
      {/* Editorial Footer */}
      <footer className="hidden md:flex bg-brand-charcoal text-white pt-32 pb-20 mt-32 border-t border-brand-cream-dark flex-col">
        <div className="container mx-auto px-10 lg:px-20">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-24">
             <div className="md:col-span-2">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-8 h-8 rounded-full bg-brand-saffron flex items-center justify-center font-bold text-brand-charcoal">R</div>
                    <span className="text-3xl font-serif font-bold italic tracking-tighter">RecipeCraft</span>
                </div>
                <p className="text-xl font-serif italic text-gray-400 max-w-md leading-relaxed">
                  Dedicated to the preservation and celebration of culinary narratives, heritage, and the art of wholesome nourishment.
                </p>
             </div>
             
             <div>
                <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-brand-saffron mb-8">Archives</h4>
                <ul className="space-y-4">
                   <li><a href="/" className="text-sm font-bold text-gray-500 hover:text-white transition-colors flex items-center gap-2 group">Journal <HiOutlineArrowUpRight className="opacity-0 group-hover:opacity-100 transition-all" /></a></li>
                   <li><a href="/explore" className="text-sm font-bold text-gray-500 hover:text-white transition-colors flex items-center gap-2 group">Curations <HiOutlineArrowUpRight className="opacity-0 group-hover:opacity-100 transition-all" /></a></li>
                   <li><a href="/auth" className="text-sm font-bold text-gray-500 hover:text-white transition-colors flex items-center gap-2 group">Registry <HiOutlineArrowUpRight className="opacity-0 group-hover:opacity-100 transition-all" /></a></li>
                </ul>
             </div>

             <div>
                <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-brand-saffron mb-8">Contact</h4>
                <p className="text-sm font-bold text-gray-500 mb-2">Curator Relations</p>
                <a href="mailto:hello@recipecraft.com" className="text-lg font-serif italic hover:text-brand-saffron transition-colors underline decoration-brand-saffron/30 underline-offset-8">hello@recipecraft.com</a>
             </div>
          </div>

          <div className="h-px bg-white/5 w-full mb-12" />
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-600">
               © {new Date().getFullYear()} RecipeCraft Archives. All Rights Reserved.
            </p>
            <div className="flex gap-10">
               <a href="#" className="text-[9px] font-bold uppercase tracking-widest text-gray-600 hover:text-white">Privacy Manifesto</a>
               <a href="#" className="text-[9px] font-bold uppercase tracking-widest text-gray-600 hover:text-white">Terms of Entry</a>
            </div>
          </div>
        </div>
      </footer>
      
      <BottomNav />
    </div>
  );
};

export default PublicLayout;
