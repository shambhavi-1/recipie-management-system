import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon: Icon, color, trend, trendValue, isPending, onClick }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      whileTap={onClick ? { scale: 0.98 } : {}}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={`card-editorial p-6 h-full relative group ${onClick ? 'cursor-pointer hover:border-brand-saffron/30' : ''}`}
    >
      {/* Background Glow */}
      <div className={`absolute -inset-2 bg-${color}/5 rounded-[2.5rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700`} />
      
      <div className="relative flex flex-col h-full">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-4 rounded-2xl bg-brand-cream border border-brand-cream-dark transition-all duration-500 group-hover:scale-110 group-hover:bg-white group-hover:shadow-xl group-hover:shadow-${color}/10`}>
            {Icon && <Icon className={`w-6 h-6 text-${color}`} />}
          </div>
          
          {trend && (
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${trend === 'up' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
              <span className="text-[8px]">{trend === 'up' ? '▲' : '▼'}</span>
              {trendValue}
            </div>
          )}
        </div>

        <div className="mt-auto">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-1">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-serif font-bold italic text-brand-charcoal">{value}</h3>
            {isPending && (
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="w-2.5 h-2.5 rounded-full bg-brand-saffron ring-4 ring-brand-saffron/20"
              />
            )}
          </div>
        </div>
      </div>

      {/* Pulsing Border for Pending */}
      {isPending && value > 0 && (
        <motion.div 
          animate={{ opacity: [0, 0.5, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="absolute inset-0 rounded-[2rem] border-2 border-brand-saffron pointer-events-none"
        />
      )}
    </motion.div>
  );
};

export default StatCard;
