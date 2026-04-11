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
    <div className="flex gap-2.5 overflow-x-auto scrollbar-hide pb-1">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.name}
          onClick={() => onChange?.(cat.name)}
          className={`flex items-center gap-2 whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
            active === cat.name
              ? 'bg-primary text-white border-primary shadow-[0_4px_14px_0_rgba(234,145,33,0.35)]'
              : 'bg-white text-textMuted border-borderLight shadow-sm hover:border-primary/40 hover:text-primary'
          }`}
        >
          <span>{cat.icon}</span>
          {cat.name}
        </button>
      ))}
    </div>
  );
};

export default CategoryChips;
