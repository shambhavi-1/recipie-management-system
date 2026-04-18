import { motion, AnimatePresence } from 'framer-motion';
import { HiXMark, HiOutlineEnvelope, HiOutlineCalendar, HiOutlineIdentification, HiOutlineCheckBadge } from 'react-icons/hi2';

const UserDetailDrawer = ({ isOpen, onClose, user, onUpdateRole, onUpdateStatus }) => {
  if (!user) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-brand-charcoal/40 backdrop-blur-sm z-[70]"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white z-[80] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-8 border-b border-brand-cream-dark flex items-center justify-between bg-brand-cream/30">
              <div className="flex items-center gap-4">
                 <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-saffron to-amber-200 flex items-center justify-center font-bold text-brand-charcoal text-2xl shadow-xl shadow-brand-saffron/10">
                   {user.displayName?.charAt(0).toUpperCase()}
                 </div>
                 <div>
                    <h2 className="text-xl font-serif font-bold italic text-brand-charcoal leading-none">{user.displayName}</h2>
                    <p className="text-[10px] text-brand-saffron font-bold uppercase tracking-[0.2em] mt-2">Member Profile</p>
                 </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-brand-cream transition-colors text-gray-400 hover:text-brand-charcoal"
              >
                <HiXMark className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-10 space-y-10">
              <section className="space-y-6">
                <div className="flex items-center gap-4 text-gray-600">
                  <div className="w-10 h-10 rounded-xl bg-brand-cream flex items-center justify-center text-brand-saffron border border-brand-cream-dark">
                    <HiOutlineEnvelope className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Email Address</p>
                    <p className="text-sm font-medium">{user.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-gray-600">
                  <div className="w-10 h-10 rounded-xl bg-brand-cream flex items-center justify-center text-brand-saffron border border-brand-cream-dark">
                    <HiOutlineIdentification className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Username</p>
                    <p className="text-sm font-medium">@{user.username || 'n/a'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-gray-600">
                  <div className="w-10 h-10 rounded-xl bg-brand-cream flex items-center justify-center text-brand-saffron border border-brand-cream-dark">
                    <HiOutlineCalendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Member Since</p>
                    <p className="text-sm font-medium">{new Date(user.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </section>

              {/* Stats Summary */}
              <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 p-6 rounded-3xl bg-brand-cream border border-brand-cream-dark text-center">
                    <p className="text-2xl font-serif font-bold italic text-brand-charcoal">{user.recipeCount || 0}</p>
                    <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-gray-400 mt-1">Total Recipes Contributed</p>
                  </div>
              </div>

              {/* Management Controls */}
              <section className="space-y-6 pt-6 border-t border-brand-cream-dark">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-brand-charcoal mb-4 flex items-center gap-3">
                   <HiOutlineCheckBadge className="w-4 h-4 text-brand-saffron" />
                   Access Control
                </h4>

                <div className="space-y-4">
                   <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-700">Account Type</p>
                      <select 
                        value={user.role} 
                        onChange={(e) => onUpdateRole(user._id, e.target.value)}
                        className="bg-brand-cream border border-brand-cream-dark rounded-xl px-4 py-2 text-xs font-bold text-brand-charcoal focus:outline-none focus:ring-2 focus:ring-brand-saffron/20 transition-all"
                      >
                         <option value="user">Standard User</option>
                         <option value="admin">System Admin</option>
                      </select>
                   </div>

                   <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-700">Service Status</p>
                      <button 
                        onClick={() => onUpdateStatus(user._id, user.status === 'active' ? 'suspended' : 'active')}
                        className={`px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                          user.status === 'active' 
                            ? 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100' 
                            : 'bg-green-50 text-green-600 border border-green-100 hover:bg-green-100'
                        }`}
                      >
                         {user.status === 'active' ? 'Suspend Account' : 'Reactivate Account'}
                      </button>
                   </div>
                </div>
              </section>
            </div>
            
            {/* Footer */}
            <div className="p-8 border-t border-brand-cream-dark bg-brand-cream/10">
               <p className="text-[9px] text-center text-gray-400 font-medium leading-relaxed">
                  Note: Updating roles or suspending users will invalidate their current sessions immediately for security.
               </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default UserDetailDrawer;
