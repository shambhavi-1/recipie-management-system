const CATEGORIES = [
  { name: 'All', icon: '🍽️' },
  { name: 'Breakfast', icon: '🥞' },
  { name: 'Lunch', icon: '🥗' },
  { name: 'Snack', icon: '🍔' },
  { name: 'Dinner', icon: '🍝' },
  { name: 'Dessert', icon: '🍰' },
  { name: 'Vegan', icon: '🥦' },
];

const CategoryChips = ({ active = 'All', onChange }) => {
  return (
    <div className="flex gap-4 overflow-x-auto scrollbar-hide py-2 px-1">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.name}
          onClick={() => onChange?.(cat.name)}
          className={`flex items-center gap-2.5 whitespace-nowrap px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 border ${
            active === cat.name
              ? 'bg-brand-saffron text-white border-brand-saffron shadow-lg shadow-brand-saffron/20 scale-105'
              : 'bg-brand-cream/50 text-brand-charcoal/60 border-brand-charcoal/5 hover:border-brand-saffron/30 hover:text-brand-saffron'
          }`}
        >
          <span className="text-lg opacity-80">{cat.icon}</span>
          {cat.name}
        </button>
      ))}
    </div>
  );
};

export default CategoryChips;
