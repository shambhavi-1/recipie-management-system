import { Link } from 'react-router-dom';
import RecipeCard from './RecipeCard';
import { motion } from 'framer-motion';

const RecipeCarousel = ({ title, recipes = [], loading = false, seeAllLink = '/explore', cardSize = 'md' }) => {
  const skeletons = [...Array(4)];

  return (
    <section>
      <div className="flex justify-between items-end mb-12">
        <div className="flex flex-col">
          <h2 className="text-4xl font-serif font-bold text-brand-charcoal tracking-tight leading-none mb-3">
            {title}
          </h2>
          <div className="h-1 w-12 bg-brand-saffron" />
        </div>
        <Link 
            to={seeAllLink} 
            className="text-[10px] font-bold uppercase tracking-[0.3em] text-brand-charcoal/40 hover:text-brand-saffron transition-all pb-1 border-b-2 border-transparent hover:border-brand-saffron"
        >
          View All
        </Link>
      </div>

      <div className="flex gap-10 overflow-x-auto scrollbar-hide pb-16 -mx-10 px-10 lg:-mx-20 lg:px-20 scroll-smooth">
        {loading
          ? skeletons.map((_, i) => (
              <div
                key={i}
                className="flex-shrink-0 w-80 aspect-[4/5] rounded-[2.5rem] bg-brand-cream-dark/20 animate-pulse"
              />
            ))
          : recipes.map((recipe, idx) => (
              <motion.div 
                key={recipe._id} 
                className="flex-shrink-0 w-80"
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: idx * 0.1 }}
              >
                <RecipeCard recipe={recipe} size={cardSize} />
              </motion.div>
            ))}
      </div>
    </section>
  );
};

export default RecipeCarousel;
