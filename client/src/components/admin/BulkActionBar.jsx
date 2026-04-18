import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineCheck, HiOutlineTrash, HiOutlineXCircle } from 'react-icons/hi2';

const BulkActionBar = ({ selectedCount, onAction, onClear }) => {
  return (
    <AnimatePresence>
      {selectedCount > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] w-full max-w-2xl px-4"
        >
          <div className="bg-brand-charcoal text-white rounded-3xl p-4 shadow-2xl shadow-brand-charcoal/40 border border-white/10 flex items-center justify-between backdrop-blur-md bg-opacity-95">
            <div className="flex items-center gap-6 pl-4">
              <div className="flex flex-col">
                <span className="text-brand-saffron font-serif font-bold italic text-xl leading-none">{selectedCount}</span>
                <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400 mt-1">Selected Items</span>
              </div>
              
              <div className="w-px h-8 bg-white/10" />

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => onAction('published')}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl hover:bg-white/5 text-xs font-bold uppercase tracking-widest text-green-400 transition-all"
                >
                  <HiOutlineCheck className="w-4 h-4" />
                  Approve
                </button>
                <button 
                  onClick={() => onAction('rejected')}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl hover:bg-white/5 text-xs font-bold uppercase tracking-widest text-red-400 transition-all"
                >
                  <HiOutlineXCircle className="w-4 h-4" />
                  Reject
                </button>
                <button 
                  onClick={() => onAction('deleted')}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl hover:bg-white/5 text-xs font-bold uppercase tracking-widest text-gray-400 transition-all"
                >
                  <HiOutlineTrash className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>

            <button 
              onClick={onClear}
              className="p-3 rounded-2xl hover:bg-white/10 text-gray-400 hover:text-white transition-all ml-4 mr-2"
              title="Clear Selection"
            >
              <HiOutlineXCircle className="w-6 h-6" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BulkActionBar;
