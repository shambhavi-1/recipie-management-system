import { HiOutlineMagnifyingGlass, HiAdjustmentsHorizontal } from 'react-icons/hi2';

const SearchBar = ({ value = '', onChange, onSubmit, readOnly = false, placeholder = 'Search recipes...', showFilter = true }) => {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') onSubmit?.();
  };

  return (
    <div className="bg-white rounded-full p-2 flex items-center gap-4 border border-brand-cream-dark shadow-sm hover:shadow-md hover:border-brand-saffron/30 transition-all duration-500">
      <div className="w-12 h-12 rounded-full bg-brand-cream flex items-center justify-center text-brand-charcoal/40 ml-1">
        <HiOutlineMagnifyingGlass className="w-6 h-6" />
      </div>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        readOnly={readOnly}
        className="flex-grow bg-transparent outline-none text-brand-charcoal font-medium placeholder:text-gray-300 text-base"
      />
      {showFilter && (
        <button className="w-12 h-12 bg-brand-charcoal hover:bg-brand-saffron rounded-full flex items-center justify-center text-white transition-all duration-300 mr-1 shadow-lg shadow-brand-charcoal/10">
          <HiAdjustmentsHorizontal className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
