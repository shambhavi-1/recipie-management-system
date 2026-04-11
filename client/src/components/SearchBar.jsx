import { HiOutlineMagnifyingGlass, HiAdjustmentsHorizontal } from 'react-icons/hi2';

const SearchBar = ({ value = '', onChange, onSubmit, readOnly = false, placeholder = 'Search recipes...', showFilter = true }) => {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') onSubmit?.();
  };

  return (
    <div className="bg-white rounded-2xl p-3 flex items-center gap-3 shadow-[0_8px_30px_rgba(0,0,0,0.07)] border border-borderLight">
      <HiOutlineMagnifyingGlass className="w-5 h-5 text-textDim ml-1 flex-shrink-0" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        readOnly={readOnly}
        className="flex-grow bg-transparent outline-none text-textBase placeholder:text-textDim text-sm"
      />
      {showFilter && (
        <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center text-primary flex-shrink-0">
          <HiAdjustmentsHorizontal className="w-4 h-4" />
        </div>
      )}
    </div>
  );
};

export default SearchBar;
