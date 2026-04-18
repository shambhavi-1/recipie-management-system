import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiPlus, 
  HiTrash, 
  HiCheckCircle, 
  HiArrowLeft, 
  HiArrowRight,
  HiOutlineCamera,
  HiOutlineBeaker,
  HiOutlineListBullet,
  HiOutlineSparkles,
  HiOutlinePencilSquare
} from 'react-icons/hi2';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import { resolveImageUrl } from '../utils/imageUrl';
import ImageUpload from '../components/ImageUpload';

/* ─── Step Components ─── */

const StepBasicInfo = ({ data, onChange, categories, images, onImagesChange }) => (
  <div className="space-y-8">
    <div className="bg-brand-cream border border-brand-cream-dark p-8 rounded-[2.5rem]">
        <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 mb-4 ml-1">Update Imagery</label>
        <ImageUpload images={images} onImagesChange={onImagesChange} maxImages={5} />
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="md:col-span-2">
        <label className="block text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-3">Refine Title</label>
        <input
          type="text"
          name="title"
          required
          value={data.title}
          onChange={onChange}
          className="w-full bg-white border-2 border-brand-cream-dark focus:border-brand-saffron rounded-2xl py-4 px-6 text-lg font-medium outline-none transition-all placeholder:text-gray-300"
          placeholder="e.g. Saffron-Infused Risotto"
        />
      </div>
      
      <div className="md:col-span-2">
        <label className="block text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-3">The Narrative</label>
        <textarea
          name="description"
          rows={3}
          value={data.description}
          onChange={onChange}
          className="w-full bg-white border-2 border-brand-cream-dark focus:border-brand-saffron rounded-2xl py-4 px-6 text-base font-medium outline-none transition-all placeholder:text-gray-300 resize-none"
          placeholder="Describe the soul of this dish..."
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-3">Cuisine Genre</label>
        <select 
          name="category" 
          value={data.category} 
          onChange={onChange} 
          className="w-full bg-white border-2 border-brand-cream-dark focus:border-brand-saffron rounded-full py-4 px-6 text-sm font-bold text-brand-charcoal appearance-none outline-none cursor-pointer"
        >
          <option value="">Select Category</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-3">Execution Level</label>
        <select 
          name="difficulty" 
          value={data.difficulty} 
          onChange={onChange} 
          className="w-full bg-white border-2 border-brand-cream-dark focus:border-brand-saffron rounded-full py-4 px-6 text-sm font-bold text-brand-charcoal appearance-none outline-none cursor-pointer"
        >
          <option value="easy">Beginner Friendly</option>
          <option value="medium">Intermediate Skill</option>
          <option value="hard">Expert Chef</option>
        </select>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:col-span-2">
         <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Prep (min)</label>
            <input type="number" name="prepTime" min="0" value={data.prepTime} onChange={onChange} className="w-full bg-gray-50 border-2 border-transparent focus:border-brand-saffron focus:bg-white rounded-2xl py-3 px-4 text-center font-bold outline-none transition-all" />
         </div>
         <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Cook (min)</label>
            <input type="number" name="cookTime" min="0" value={data.cookTime} onChange={onChange} className="w-full bg-gray-50 border-2 border-transparent focus:border-brand-saffron focus:bg-white rounded-2xl py-3 px-4 text-center font-bold outline-none transition-all" />
         </div>
         <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Servings</label>
            <input type="number" name="servings" min="1" value={data.servings} onChange={onChange} className="w-full bg-gray-50 border-2 border-transparent focus:border-brand-saffron focus:bg-white rounded-2xl py-3 px-4 text-center font-bold outline-none transition-all" />
         </div>
         <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Calories</label>
            <input type="number" name="calories" min="0" value={data.calories} onChange={onChange} className="w-full bg-gray-50 border-2 border-transparent focus:border-brand-saffron focus:bg-white rounded-2xl py-3 px-4 text-center font-bold outline-none transition-all" placeholder="Optional" />
         </div>
      </div>

      <div className="md:col-span-2">
        <label className="block text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-3">Keywords <span className="text-gray-400 lowercase">(comma separated)</span></label>
        <input
          type="text"
          name="tags"
          value={data.tags}
          onChange={onChange}
          className="w-full bg-white border-2 border-brand-cream-dark focus:border-brand-saffron rounded-full py-4 px-6 text-sm font-medium outline-none transition-all"
          placeholder="e.g. Italian, Autumn, Quick"
        />
      </div>
    </div>
  </div>
);

const StepIngredients = ({ ingredients, onChangeIngredient, onAdd, onRemove }) => (
  <div className="space-y-6">
    <div className="flex items-center justify-between mb-8">
        <div>
            <h3 className="text-brand-charcoal font-serif text-2xl font-bold">The Elements</h3>
            <p className="text-gray-400 text-sm">Refine the components for this dish.</p>
        </div>
        <button
            type="button"
            onClick={onAdd}
            className="w-12 h-12 bg-brand-charcoal text-white rounded-full flex items-center justify-center hover:bg-brand-saffron transition-all shadow-lg"
        >
            <HiPlus className="w-6 h-6" />
        </button>
    </div>

    <div className="space-y-3">
      {ingredients.map((ing, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-4 items-center bg-brand-cream p-4 rounded-3xl border border-brand-cream-dark group"
        >
          <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-xs font-bold text-brand-charcoal shrink-0">
             {idx + 1}
          </span>
          <div className="flex-1 grid grid-cols-12 gap-3">
            <input
              className="col-span-6 bg-transparent border-b-2 border-brand-cream-dark focus:border-brand-saffron outline-none py-1.5 font-bold text-sm"
              placeholder="Element name"
              value={ing.name}
              onChange={(e) => onChangeIngredient(idx, 'name', e.target.value)}
            />
            <input
              className="col-span-3 bg-transparent border-b-2 border-brand-cream-dark focus:border-brand-saffron outline-none py-1.5 font-bold text-sm text-center"
              placeholder="Qty"
              value={ing.quantity}
              onChange={(e) => onChangeIngredient(idx, 'quantity', e.target.value)}
            />
            <input
              className="col-span-3 bg-transparent border-b-2 border-brand-cream-dark focus:border-brand-saffron outline-none py-1.5 font-bold text-sm"
              placeholder="Unit"
              value={ing.unit}
              onChange={(e) => onChangeIngredient(idx, 'unit', e.target.value)}
            />
          </div>
          <button
            type="button"
            onClick={() => onRemove(idx)}
            disabled={ingredients.length === 1}
            className="p-2 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-0"
          >
            <HiTrash className="w-5 h-5" />
          </button>
        </motion.div>
      ))}
    </div>
  </div>
);

const StepInstructions = ({ instructions, onChangeStep, onAdd, onRemove }) => (
  <div className="space-y-6">
    <div className="flex items-center justify-between mb-8">
        <div>
            <h3 className="text-brand-charcoal font-serif text-2xl font-bold">The Narrative</h3>
            <p className="text-gray-400 text-sm">Update the guidance for culinary success.</p>
        </div>
        <button
            type="button"
            onClick={onAdd}
            className="w-12 h-12 bg-brand-charcoal text-white rounded-full flex items-center justify-center hover:bg-brand-saffron transition-all shadow-lg"
        >
            <HiPlus className="w-6 h-6" />
        </button>
    </div>

    <div className="space-y-6">
      {instructions.map((step, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-6 items-start group"
        >
          <div className="w-10 h-10 rounded-full bg-brand-charcoal text-white flex items-center justify-center font-bold text-sm shrink-0 mt-1 shadow-lg">
            {idx + 1}
          </div>
          <div className="flex-1 relative">
             <textarea
                required
                rows={2}
                value={step}
                onChange={(e) => onChangeStep(idx, e.target.value)}
                className="w-full bg-brand-cream border-2 border-brand-cream-dark focus:border-brand-saffron rounded-2xl py-4 px-6 text-sm font-medium outline-none transition-all placeholder:text-gray-400 resize-none"
                placeholder={`Tell us what happens in step ${idx + 1}...`}
              />
              <button
                type="button"
                onClick={() => onRemove(idx)}
                disabled={instructions.length === 1}
                className="absolute -right-12 top-1/2 -translate-y-1/2 p-2 text-gray-300 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-0"
              >
                <HiTrash className="w-5 h-5" />
              </button>
          </div>
        </motion.div>
      ))}
    </div>
  </div>
);

const StepPreview = ({ data, images }) => {
  const totalTime = (Number(data.prepTime) || 0) + (Number(data.cookTime) || 0);
  const tags = data.tags.split(',').map((t) => t.trim()).filter(Boolean);
  return (
    <div className="space-y-8">
      <div className="relative h-64 rounded-[3rem] overflow-hidden group shadow-2xl">
        {images && images.length > 0 ? (
          <img src={resolveImageUrl(images[0].url)} alt="Preview" className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110" />
        ) : (
          <div className="w-full h-full bg-brand-cream flex flex-col items-center justify-center text-brand-charcoal/20">
             <HiOutlineCamera className="w-16 h-16 mb-4" />
             <span className="font-bold uppercase tracking-widest text-xs">Awaiting Imagery</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal/60 to-transparent" />
        <div className="absolute bottom-8 left-8 right-8">
           <h3 className="text-3xl font-serif text-white font-bold mb-2">{data.title || 'Exquisite Untitled Recipe'}</h3>
           <div className="flex items-center gap-4 text-white/80 text-xs font-bold uppercase tracking-widest">
              <span>{totalTime} Mins</span>
              <span className="w-1.5 h-1.5 rounded-full bg-brand-saffron" />
              <span>{data.difficulty}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-brand-saffron" />
              <span>{data.servings} Servings</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
         <div className="bg-brand-cream border border-brand-cream-dark rounded-[2rem] p-8">
            <h4 className="text-brand-charcoal font-serif text-xl font-bold mb-6 flex items-center gap-2">
               <HiOutlineBeaker className="text-brand-saffron" /> The Elements
            </h4>
            <div className="space-y-4">
               {data.ingredients.slice(0, 4).map((ing, i) => (
                 <div key={i} className="flex justify-between items-center text-sm border-b border-brand-cream-dark pb-3">
                   <span className="font-medium text-gray-500">{ing.name || 'Undefined Element'}</span>
                   <span className="font-bold text-brand-charcoal">{ing.quantity} {ing.unit}</span>
                 </div>
               ))}
               {data.ingredients.length > 4 && <p className="text-[10px] text-brand-saffron font-bold uppercase tracking-widest">+ {data.ingredients.length - 4} more</p>}
            </div>
         </div>

         <div className="bg-brand-charcoal rounded-[2rem] p-8 text-white">
            <h4 className="text-white font-serif text-xl font-bold mb-6 flex items-center gap-2">
               <HiOutlineListBullet className="text-brand-saffron" /> Execution Steps
            </h4>
            <div className="space-y-4">
               {data.instructions.slice(0, 3).map((step, i) => (
                 <div key={i} className="flex gap-4 items-start">
                    <span className="text-brand-saffron font-bold font-serif italic text-lg">{i+1}.</span>
                    <p className="text-xs text-white/60 line-clamp-2 leading-relaxed">{step || 'Awaiting instruction detail...'}</p>
                 </div>
               ))}
               {data.instructions.length > 3 && <p className="text-[10px] text-brand-saffron font-bold uppercase tracking-widest">+ {data.instructions.length - 3} more steps</p>}
            </div>
         </div>
      </div>
    </div>
  );
};

/* ─── Main Component ─── */
const STEPS = [
  { id: 1, label: 'Vision', desc: 'Define your culinary concept' },
  { id: 2, label: 'Elements', desc: 'Gather your ingredients' },
  { id: 3, label: 'Chronicle', desc: 'Narrate the cooking process' },
  { id: 4, label: 'Gallery', desc: 'Review your creation' },
];

const EditRecipe = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    prepTime: 15,
    cookTime: 30,
    servings: 2,
    difficulty: 'medium',
    calories: '',
    tags: '',
    ingredients: [{ name: '', quantity: '', unit: '' }],
    instructions: [''],
  });
  const [images, setImages] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/categories'),
      api.get(`/recipes/${id}`)
    ])
      .then(([catsRes, recipeRes]) => {
        if (catsRes.data.success) setCategories(catsRes.data.data.categories);
        if (recipeRes.data.success) {
          const r = recipeRes.data.data.recipe;
          setFormData({
            title: r.title || '',
            description: r.description || '',
            category: r.category?._id || r.category || '',
            prepTime: r.prepTime || 15,
            cookTime: r.cookTime || 30,
            servings: r.servings || 2,
            difficulty: (r.difficulty || 'medium').toLowerCase(),
            calories: r.nutritionFacts?.calories || '',
            tags: r.tags ? r.tags.join(', ') : '',
            ingredients: r.ingredients?.length 
              ? r.ingredients.map(ing => ({ 
                  name: ing.name || ing.item || '', 
                  quantity: ing.quantity || ing.amount || '', 
                  unit: ing.unit || '' 
                }))
              : [{ name: '', quantity: '', unit: '' }],
            instructions: typeof r.instructions === 'string' 
              ? r.instructions.split('\n').filter(Boolean) 
              : (Array.isArray(r.instructions) ? r.instructions : ['']),
          });
          if (r.images) setImages(r.images);
        }
      })
      .catch((err) => {
        toast.error('Failed to load recipe details');
        console.error(err);
      })
      .finally(() => setFetching(false));
  }, [id]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleIngredientChange = (i, field, val) => {
    const list = [...formData.ingredients];
    list[i][field] = val;
    setFormData({ ...formData, ingredients: list });
  };

  const handleInstructionChange = (i, val) => {
    const list = [...formData.instructions];
    list[i] = val;
    setFormData({ ...formData, instructions: list });
  };

  const validateStep = () => {
    if (currentStep === 1) {
      if (!formData.title.trim()) { toast.error('A masterpiece needs a title'); return false; }
      if (!formData.category) { toast.error('Please classify this cuisine'); return false; }
    }
    if (currentStep === 2 && formData.ingredients.some((i) => !i.name || !i.name.trim())) {
      toast.error('Every element must have a designation');
      return false;
    }
    if (currentStep === 3 && formData.instructions.some((s) => !s.trim())) {
      toast.error('The narrative requires steps');
      return false;
    }
    return true;
  };

  const next = () => {
    if (!validateStep()) return;
    setCurrentStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const prev = () => {
    setCurrentStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        ...formData,
        tags: formData.tags.split(',').map((t) => t.trim()).filter(Boolean),
        prepTime: Number(formData.prepTime),
        cookTime: Number(formData.cookTime),
        servings: Number(formData.servings) || 2,
        calories: Number(formData.calories) || 0,
        instructions: formData.instructions.filter(Boolean).join('\n'),
        images,
      };
      const res = await api.put(`/recipes/${id}`, payload);
      if (res.data.success) {
        toast.success('Creation Updated! 🎉');
        navigate(`/recipe/${res.data.data.recipe.slug}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand-saffron border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-brand-charcoal font-serif italic animate-pulse">Gathering details...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-24">
      {/* Editorial Navigation Stepper */}
      <div className="bg-brand-cream border-b border-brand-cream-dark px-6 py-10 sticky top-0 z-40 backdrop-blur-md bg-opacity-90">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div>
              <button 
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-brand-charcoal/40 hover:text-brand-saffron font-bold text-xs uppercase tracking-[0.2em] mb-2 group transition-all"
              >
                 <HiArrowLeft className="group-hover:-translate-x-1 transition-transform" /> Back
              </button>
              <h1 className="text-3xl font-serif font-bold text-brand-charcoal italic">Refining Your Craft</h1>
            </div>

            <nav className="flex items-center gap-4">
                {STEPS.map((step, idx) => (
                    <div key={step.id} className="flex items-center">
                        <div 
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs transition-all duration-500 border-2 ${
                            currentStep >= step.id 
                            ? 'bg-brand-charcoal text-white border-brand-charcoal' 
                            : 'bg-white text-gray-300 border-brand-cream-dark'
                          }`}
                        >
                            {currentStep > step.id ? <HiCheckCircle className="w-5 h-5 text-brand-saffron" /> : step.id}
                        </div>
                        {idx < STEPS.length - 1 && (
                            <div className={`w-8 h-0.5 rounded-full mx-2 transition-all duration-700 ${currentStep > step.id ? 'bg-brand-charcoal' : 'bg-brand-cream-dark'}`} />
                        )}
                    </div>
                ))}
            </nav>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-6 mt-16">
        <div className="mb-12">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
                <div className="mb-12">
                   <span className="text-brand-saffron font-bold text-xs uppercase tracking-[0.3em] mb-2 block">Chapter {currentStep}</span>
                   <h2 className="text-4xl font-serif text-brand-charcoal font-bold tracking-tight">{STEPS[currentStep-1].label}</h2>
                   <p className="text-gray-400 font-medium italic mt-1">{STEPS[currentStep-1].desc}</p>
                </div>

                {currentStep === 1 && (
                  <StepBasicInfo data={formData} onChange={handleChange} categories={categories} images={images} onImagesChange={setImages} />
                )}
                {currentStep === 2 && (
                  <StepIngredients
                    ingredients={formData.ingredients}
                    onChangeIngredient={handleIngredientChange}
                    onAdd={() => setFormData({ ...formData, ingredients: [...formData.ingredients, { name: '', quantity: '', unit: '' }] })}
                    onRemove={(i) => setFormData({ ...formData, ingredients: formData.ingredients.filter((_, idx) => idx !== i) })}
                  />
                )}
                {currentStep === 3 && (
                  <StepInstructions
                    instructions={formData.instructions}
                    onChangeStep={handleInstructionChange}
                    onAdd={() => setFormData({ ...formData, instructions: [...formData.instructions, ''] })}
                    onRemove={(i) => setFormData({ ...formData, instructions: formData.instructions.filter((_, idx) => idx !== i) })}
                  />
                )}
                {currentStep === 4 && <StepPreview data={formData} images={images} />}
            </motion.div>
        </div>

        {/* Action Bar */}
        <div className="flex border-t border-brand-cream-dark pt-12 justify-between items-center">
            <button
                type="button"
                onClick={prev}
                disabled={currentStep === 1}
                className="px-8 py-4 rounded-full font-bold text-sm uppercase tracking-widest text-brand-charcoal hover:bg-brand-cream disabled:opacity-0 transition-all border-2 border-transparent"
            >
                Previous Chapter
            </button>

            {currentStep < 4 ? (
                <button
                    type="button"
                    onClick={next}
                    className="px-10 py-4 bg-brand-charcoal text-white rounded-full font-bold text-sm uppercase tracking-widest hover:bg-brand-saffron transition-all shadow-xl shadow-brand-charcoal/10 flex items-center gap-3 group"
                >
                    Next Step <HiArrowRight className="group-hover:translate-x-1 transition-transform" />
                </button>
            ) : (
                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading}
                    className="px-12 py-5 bg-brand-saffron text-white rounded-full font-bold text-sm uppercase tracking-[0.2em] hover:bg-brand-charcoal transition-all shadow-2xl shadow-brand-saffron/30 flex items-center gap-3"
                >
                    {loading ? (
                       <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                       <>Update Masterpiece <HiOutlinePencilSquare className="w-5 h-5" /></>
                    )}
                </button>
            )}
        </div>
      </main>
    </div>
  );
};

export default EditRecipe;
