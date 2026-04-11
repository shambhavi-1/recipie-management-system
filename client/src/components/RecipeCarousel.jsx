import { Link } from 'react-router-dom';
import RecipeCard from './RecipeCard';

const RecipeCarousel = ({ title, recipes = [], loading = false, seeAllLink = '/explore', cardSize = 'md' }) => {
  const skeletons = [...Array(4)];

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg font-bold text-textBase">{title}</h2>
        <Link to={seeAllLink} className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors">
          See All
        </Link>
      </div>

      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-1 px-1">
        {loading
          ? skeletons.map((_, i) => (
              <div
                key={i}
                className="flex-shrink-0 w-44 h-56 rounded-3xl bg-white animate-pulse border border-borderLight"
              />
            ))
          : recipes.map((recipe) => (
              <div key={recipe._id} className="flex-shrink-0 w-44">
                <RecipeCard recipe={recipe} size={cardSize} />
              </div>
            ))}
      </div>
    </div>
  );
};

export default RecipeCarousel;
