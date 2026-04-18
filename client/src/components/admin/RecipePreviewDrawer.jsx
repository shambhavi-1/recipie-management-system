import { motion, AnimatePresence } from 'framer-motion';
import { HiXMark, HiOutlineClock, HiOutlineUsers, HiOutlineFire } from 'react-icons/hi2';
import { resolveImageUrl } from '../../utils/imageUrl';

const RecipePreviewDrawer = ({ isOpen, onClose, recipe }) => {
  if (!recipe) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-brand-charcoal/40 backdrop-blur-sm z-[70]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-white z-[80] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-brand-cream-dark flex items-center justify-between bg-brand-cream/30">
              <div>
                <h2 className="text-xl font-serif font-bold italic text-brand-charcoal">Recipe Inspection</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Reviewing: {recipe.title}</p>
              </div>
              <button 
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-brand-cream transition-colors text-gray-400 hover:text-brand-charcoal"
              >
                <HiXMark className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
              {/* Image Preview */}
              <div className="aspect-[4/3] rounded-[2rem] overflow-hidden bg-brand-cream border border-brand-cream-dark shadow-inner flex items-center justify-center">
                {resolveImageUrl(recipe.image?.url || recipe.images?.[0]?.url) ? (
                  <img 
                    src={resolveImageUrl(recipe.image?.url || recipe.images?.[0]?.url)} 
                    alt={recipe.title} 
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <HiOutlineFire className="w-12 h-12" />
                  </div>
                )}
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-brand-cream border border-brand-cream-dark text-center">
                  <HiOutlineClock className="w-5 h-5 mx-auto mb-2 text-brand-saffron" />
                  <p className="text-xs font-bold text-brand-charcoal">{recipe.prepTime + recipe.cookTime}m</p>
                  <p className="text-[9px] uppercase tracking-wider text-gray-400 font-medium">Total Time</p>
                </div>
                <div className="p-4 rounded-2xl bg-brand-cream border border-brand-cream-dark text-center">
                  <HiOutlineUsers className="w-5 h-5 mx-auto mb-2 text-brand-saffron" />
                  <p className="text-xs font-bold text-brand-charcoal">{recipe.servings}</p>
                  <p className="text-[9px] uppercase tracking-wider text-gray-400 font-medium">Servings</p>
                </div>
                <div className="p-4 rounded-2xl bg-brand-cream border border-brand-cream-dark text-center">
                  <div className="w-5 h-5 mx-auto mb-2 rounded-full border-2 border-brand-saffron flex items-center justify-center text-[10px] font-bold text-brand-saffron">
                    {recipe.difficulty.charAt(0).toUpperCase()}
                  </div>
                  <p className="text-xs font-bold text-brand-charcoal capitalize">{recipe.difficulty}</p>
                  <p className="text-[9px] uppercase tracking-wider text-gray-400 font-medium">Level</p>
                </div>
              </div>

              <section>
                <h4 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-4 flex items-center gap-2">
                  <span className="w-6 h-px bg-brand-saffron/30" />
                  Story & Context
                </h4>
                <p className="text-sm leading-relaxed text-gray-600 italic font-serif">
                   "{recipe.description || 'No description provided.'}"
                </p>
              </section>

              <section>
                <h4 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-4 flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-saffron" />
                  Ingredients
                </h4>
                <ul className="space-y-3">
                  {recipe.ingredients?.map((ing, idx) => (
                    <li key={idx} className="flex items-center justify-between py-2 border-b border-brand-cream-dark text-sm">
                      <span className="text-gray-600 font-medium">{ing.name}</span>
                      <span className="font-serif font-bold italic text-brand-charcoal">{ing.quantity} {ing.unit}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h4 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-4 flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-saffron" />
                  Instructions
                </h4>
                <div className="space-y-6">
                  {recipe.instructions?.split('\n').filter(Boolean).map((step, idx) => (
                    <div key={idx} className="flex gap-4">
                      <span className="shrink-0 w-6 h-6 rounded-full bg-brand-cream border border-brand-cream-dark flex items-center justify-center font-bold text-[10px] text-brand-saffron">
                        {idx + 1}
                      </span>
                      <p className="text-sm text-gray-600 leading-relaxed pt-0.5">{step}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Footer Actions */}
            <div className="p-8 border-t border-brand-cream-dark bg-brand-cream/10 grid grid-cols-2 gap-4">
               <button 
                 onClick={() => onClose('reject')}
                 className="px-6 py-3.5 rounded-2xl border border-red-200 text-red-600 text-xs font-bold uppercase tracking-widest hover:bg-red-50 transition-all font-sans"
               >
                 Reject Submission
               </button>
               <button 
                 onClick={() => onClose('approve')}
                 className="px-6 py-3.5 rounded-2xl bg-brand-saffron text-brand-charcoal text-xs font-bold uppercase tracking-widest hover:shadow-xl hover:shadow-brand-saffron/20 transition-all font-sans"
               >
                 Approve & Publish
               </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default RecipePreviewDrawer;
