import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiPlus, HiTrash, HiCheckCircle, HiArrowLeft, HiArrowRight } from 'react-icons/hi2';
import api from '../utils/axios';
import toast from 'react-hot-toast';
import ImageUpload from '../components/ImageUpload';
import { resolveImageUrl } from '../utils/imageUrl';

/* ─── Step Components ─── */

const StepBasicInfo = ({ data, onChange, categories, images, onImagesChange }) => (
  <div className="space-y-5">
    <ImageUpload images={images} onImagesChange={onImagesChange} maxImages={5} />
    <div>
      <label className="block text-sm font-semibold text-textBase mb-2">Recipe Title <span className="text-red-500">*</span></label>
      <input
        type="text"
        name="title"
        required
        value={data.title}
        onChange={onChange}
        className="input-field"
        placeholder="e.g. Tuscan Herb Focaccia"
      />
    </div>
    <div>
      <label className="block text-sm font-semibold text-textBase mb-2">Description</label>
      <textarea
        name="description"
        rows={3}
        value={data.description}
        onChange={onChange}
        className="input-field resize-none"
        placeholder="A brief, enticing description of your dish..."
      />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-semibold text-textBase mb-2">Category</label>
        <select name="category" value={data.category} onChange={onChange} className="input-field bg-white cursor-pointer">
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-semibold text-textBase mb-2">Difficulty</label>
        <select name="difficulty" value={data.difficulty} onChange={onChange} className="input-field bg-white cursor-pointer">
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-semibold text-textBase mb-2">Prep Time (mins)</label>
        <input type="number" name="prepTime" min="0" value={data.prepTime} onChange={onChange} className="input-field" />
      </div>
      <div>
        <label className="block text-sm font-semibold text-textBase mb-2">Cook Time (mins)</label>
        <input type="number" name="cookTime" min="0" value={data.cookTime} onChange={onChange} className="input-field" />
      </div>
      <div>
        <label className="block text-sm font-semibold text-textBase mb-2">Servings</label>
        <input type="number" name="servings" min="1" value={data.servings} onChange={onChange} className="input-field" />
      </div>
    </div>
    <div>
      <label className="block text-sm font-semibold text-textBase mb-2">Tags <span className="text-textDim font-normal">(comma separated)</span></label>
      <input
        type="text"
        name="tags"
        value={data.tags}
        onChange={onChange}
        className="input-field"
        placeholder="vegan, healthy, italian"
      />
    </div>
  </div>
);

const StepIngredients = ({ ingredients, onChangeIngredient, onAdd, onRemove }) => (
  <div>
    <p className="text-sm text-textMuted mb-4">Add all the ingredients your recipe needs. Be specific with quantities!</p>
    <div className="space-y-3">
      {ingredients.map((ing, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex gap-2 items-center"
        >
          <div className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
            {idx + 1}
          </div>
          <div className="flex-1 grid grid-cols-5 gap-2">
            <input
              className="input-field col-span-2 py-2 text-sm"
              placeholder="Ingredient"
              value={ing.name}
              onChange={(e) => onChangeIngredient(idx, 'name', e.target.value)}
            />
            <input
              className="input-field py-2 text-sm"
              placeholder="Amount"
              value={ing.quantity}
              onChange={(e) => onChangeIngredient(idx, 'quantity', e.target.value)}
            />
            <input
              className="input-field py-2 text-sm"
              placeholder="Unit"
              value={ing.unit}
              onChange={(e) => onChangeIngredient(idx, 'unit', e.target.value)}
            />
            <button
              type="button"
              onClick={() => onRemove(idx)}
              disabled={ingredients.length === 1}
              className="p-2 text-textDim hover:text-red-500 transition-colors disabled:opacity-30"
            >
              <HiTrash className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      ))}
    </div>
    <button
      type="button"
      onClick={onAdd}
      className="mt-4 flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80"
    >
      <HiPlus className="w-4 h-4" /> Add ingredient
    </button>
  </div>
);

const StepInstructions = ({ instructions, onChangeStep, onAdd, onRemove }) => (
  <div>
    <p className="text-sm text-textMuted mb-4">Break down your recipe into clear, simple steps. One action per step works best.</p>
    <div className="space-y-4">
      {instructions.map((step, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex gap-3 items-start"
        >
          <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm flex-shrink-0 mt-2">
            {idx + 1}
          </div>
          <textarea
            required
            rows={2}
            value={step}
            onChange={(e) => onChangeStep(idx, e.target.value)}
            className="input-field resize-none flex-1 py-2.5 text-sm"
            placeholder={`Describe step ${idx + 1}...`}
          />
          <button
            type="button"
            onClick={() => onRemove(idx)}
            disabled={instructions.length === 1}
            className="mt-3 p-2 text-textDim hover:text-red-500 transition-colors disabled:opacity-30"
          >
            <HiTrash className="w-4 h-4" />
          </button>
        </motion.div>
      ))}
    </div>
    <button
      type="button"
      onClick={onAdd}
      className="mt-4 flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80"
    >
      <HiPlus className="w-4 h-4" /> Add step
    </button>
  </div>
);

const StepPreview = ({ data, images }) => {
  const totalTime = (Number(data.prepTime) || 0) + (Number(data.cookTime) || 0);
  const tags = data.tags.split(',').map((t) => t.trim()).filter(Boolean);
  return (
    <div className="space-y-5">
      {images && images.length > 0 && (
        <div className="w-full h-48 rounded-2xl overflow-hidden border border-borderLight shadow-sm">
          <img src={resolveImageUrl(images[0].url)} alt="Preview" className="w-full h-full object-cover" />
        </div>
      )}
      <div className="bg-surfaceHover rounded-2xl p-5 border border-borderLight">
        <h3 className="font-serif text-xl text-textBase font-bold mb-1">{data.title || 'Untitled Recipe'}</h3>
        <p className="text-textMuted text-sm">{data.description || 'No description.'}</p>
        <div className="flex gap-4 mt-4 text-sm">
          <span className="text-textDim">⏱ {totalTime} mins</span>
          <span className="text-textDim">📊 {data.difficulty}</span>
          <span className="text-textDim">🍽 {data.ingredients.length} ingredients</span>
          <span className="text-textDim">📋 {data.instructions.length} steps</span>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {tags.map((t) => <span key={t} className="px-2.5 py-1 rounded-full bg-white border border-borderLight text-xs text-textMuted font-medium">#{t}</span>)}
          </div>
        )}
      </div>

      <div>
        <h4 className="font-semibold text-textBase mb-3 text-sm">Ingredients ({data.ingredients.length})</h4>
        <div className="space-y-2">
          {data.ingredients.slice(0, 5).map((ing, i) => (
            <div key={i} className="flex justify-between text-sm text-textMuted py-1 border-b border-borderLight">
              <span>{ing.name || '–'}</span>
              <span className="font-medium">{ing.quantity} {ing.unit}</span>
            </div>
          ))}
          {data.ingredients.length > 5 && <p className="text-xs text-textDim">+ {data.ingredients.length - 5} more</p>}
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-textBase mb-3 text-sm">Steps ({data.instructions.length})</h4>
        <div className="space-y-2">
          {data.instructions.slice(0, 3).map((step, i) => (
            <div key={i} className="flex gap-3 text-sm text-textMuted">
              <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span>
              <p className="line-clamp-1">{step || '–'}</p>
            </div>
          ))}
          {data.instructions.length > 3 && <p className="text-xs text-textDim">+ {data.instructions.length - 3} more steps</p>}
        </div>
      </div>
    </div>
  );
};

/* ─── Main Component ─── */
const STEPS = [
  { id: 1, label: 'Basic Info', desc: 'Name & details' },
  { id: 2, label: 'Ingredients', desc: 'What you need' },
  { id: 3, label: 'Steps', desc: 'How to cook' },
  { id: 4, label: 'Preview', desc: 'Review & publish' },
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
    if (currentStep === 1 && !formData.title.trim()) {
      toast.error('Please enter a recipe title');
      return false;
    }
    if (currentStep === 2 && formData.ingredients.some((i) => !i.name || !i.name.trim())) {
      toast.error('All ingredients must have a name');
      return false;
    }
    if (currentStep === 2 && formData.ingredients.some((i) => !i.quantity || !i.quantity.trim())) {
      toast.error('All ingredients must have an amount/quantity');
      return false;
    }
    if (currentStep === 3 && formData.instructions.some((s) => !s.trim())) {
      toast.error('All steps must have content');
      return false;
    }
    return true;
  };

  const next = () => {
    if (!validateStep()) return;
    setCurrentStep((s) => Math.min(4, s + 1));
  };

  const prev = () => setCurrentStep((s) => Math.max(1, s - 1));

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
        instructions: formData.instructions.filter(Boolean).join('\n'),
        images,
      };
      const res = await api.put(`/recipes/${id}`, payload);
      if (res.data.success) {
        toast.success('Recipe updated! 🎉');
        navigate(`/recipe/${res.data.data.recipe.slug}`);
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to update recipe');
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b border-borderLight px-4 py-4 sticky top-0 z-30">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full border border-borderLight flex items-center justify-center text-textMuted hover:text-primary">
              <HiArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-serif text-lg font-bold text-textBase">Edit Recipe</h1>
              <p className="text-xs text-textMuted">Step {currentStep} of {STEPS.length} — {STEPS[currentStep - 1].label}</p>
            </div>
          </div>

          {/* Step indicators */}
          <div className="flex gap-2 items-center">
            {STEPS.map((step, idx) => (
              <div key={step.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                      currentStep > step.id
                        ? 'bg-green-500 text-white'
                        : currentStep === step.id
                        ? 'bg-primary text-white shadow-[0_0_0_3px_rgba(234,145,33,0.2)]'
                        : 'bg-white border-2 border-borderEm text-textDim'
                    }`}
                  >
                    {currentStep > step.id ? <HiCheckCircle className="w-4 h-4" /> : step.id}
                  </div>
                  <span className={`text-[9px] mt-1 font-medium hidden sm:block ${currentStep === step.id ? 'text-primary' : 'text-textDim'}`}>
                    {step.label}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`h-0.5 flex-1 mx-1 mt-[-12px] rounded-full transition-all duration-500 ${currentStep > step.id ? 'bg-green-500' : 'bg-borderLight'}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        {error && (
          <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl mb-5 border border-red-100">⚠️ {error}</div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="bg-white rounded-2xl border border-borderLight shadow-sm p-6"
          >
            <div className="mb-6">
              <h2 className="font-serif text-2xl text-textBase font-bold">{STEPS[currentStep - 1].label}</h2>
              <p className="text-textMuted text-sm mt-1">{STEPS[currentStep - 1].desc}</p>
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
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center mt-6">
          <button
            type="button"
            onClick={prev}
            disabled={currentStep === 1}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-borderLight text-textMuted text-sm font-medium hover:bg-white disabled:opacity-30 transition-colors"
          >
            <HiArrowLeft className="w-4 h-4" /> Back
          </button>

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={next}
              className="btn-primary flex items-center gap-2 px-6 py-2.5"
            >
              Next <HiArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary flex items-center gap-2 px-8 py-2.5"
            >
              {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {loading ? 'Updating...' : '🚀 Update Recipe'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditRecipe;
