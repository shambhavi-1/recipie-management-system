require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User.model');
const Category = require('../models/Category.model');
const Recipe = require('../models/Recipe.model');
const Rating = require('../models/Rating.model');
const Comment = require('../models/Comment.model');

const categories = [
  { name: 'Breakfast', icon: '🥞', color: '#f59e0b', order: 1 },
  { name: 'Lunch', icon: '🥗', color: '#10b981', order: 2 },
  { name: 'Dinner', icon: '🍝', color: '#e8623a', order: 3 },
  { name: 'Desserts', icon: '🍰', color: '#ec4899', order: 4 },
  { name: 'Snacks', icon: '🍿', color: '#8b5cf6', order: 5 },
  { name: 'Beverages', icon: '🥤', color: '#06b6d4', order: 6 },
  { name: 'Soups', icon: '🍲', color: '#d97706', order: 7 },
  { name: 'Salads', icon: '🥬', color: '#22c55e', order: 8 },
  { name: 'Appetizers', icon: '🧆', color: '#f43f5e', order: 9 },
  { name: 'Baking', icon: '🍞', color: '#a16207', order: 10 },
];

const users = [
  { displayName: 'Admin User', email: 'admin@recipecraft.com', password: 'admin123', role: 'admin' },
  { displayName: 'Chef Maria', email: 'maria@example.com', password: 'password123', role: 'user', bio: 'Passionate about Italian cuisine' },
  { displayName: 'Baker Tom', email: 'tom@example.com', password: 'password123', role: 'user', bio: 'Baking is my therapy' },
  { displayName: 'Foodie Sara', email: 'sara@example.com', password: 'password123', role: 'user', bio: 'Always exploring new flavors' },
  { displayName: 'Chef Raj', email: 'raj@example.com', password: 'password123', role: 'user', bio: 'Indian spices are my superpower' },
];

const recipeTemplates = [
  // Breakfast
  { title: 'Classic Buttermilk Pancakes', cat: 'Breakfast', diff: 'easy', prep: 10, cook: 15, serv: 4, tags: ['vegetarian'], desc: 'Fluffy golden pancakes perfect for a lazy weekend morning.', img: 'https://images.unsplash.com/photo-1597249637214-a85d31f434d6?q=80&w=686&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', nut: { cal: 350, fat: 12, pro: 8, carb: 45 } },
  { title: 'Avocado Toast with Poached Eggs', cat: 'Breakfast', diff: 'easy', prep: 5, cook: 10, serv: 2, tags: ['vegetarian', 'healthy'], desc: 'Creamy avocado on sourdough topped with perfectly poached eggs.', img: 'https://images.unsplash.com/photo-1613769049987-b31b641f25b1?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8QXZvY2FkbyUyMFRvYXN0JTIwd2l0aCUyMFBvYWNoZWQlMjBFZ2dzfGVufDB8fDB8fHww', nut: { cal: 280, fat: 18, pro: 14, carb: 22 } },
  { title: 'French Omelette with Herbs', cat: 'Breakfast', diff: 'medium', prep: 5, cook: 8, serv: 1, tags: ['vegetarian', 'gluten-free'], desc: 'A silky smooth French omelette filled with fresh herbs.', img: 'https://images.unsplash.com/photo-1510693206972-df098062cb71?auto=format&fit=crop&q=80&w=800', nut: { cal: 210, fat: 16, pro: 13, carb: 2 } },
  { title: 'Overnight Oats with Berries', cat: 'Breakfast', diff: 'easy', prep: 10, cook: 0, serv: 2, tags: ['vegetarian', 'healthy', 'vegan'], desc: 'No-cook overnight oats layered with fresh mixed berries.', img: 'https://images.unsplash.com/photo-1517673400267-0251440c45dc?auto=format&fit=crop&q=80&w=800', nut: { cal: 310, fat: 6, pro: 10, carb: 58 } },
  { title: 'Eggs Benedict with Hollandaise', cat: 'Breakfast', diff: 'hard', prep: 15, cook: 20, serv: 2, tags: [], desc: 'The brunch classic with a velvety homemade hollandaise sauce.', img: 'https://images.unsplash.com/photo-1600335895229-6e75511892c8?auto=format&fit=crop&q=80&w=800', nut: { cal: 450, fat: 32, pro: 18, carb: 24 } },

  // Lunch
  { title: 'Mediterranean Quinoa Bowl', cat: 'Lunch', diff: 'easy', prep: 15, cook: 20, serv: 2, tags: ['vegetarian', 'healthy', 'gluten-free'], desc: 'A vibrant bowl loaded with quinoa, roasted veggies, and feta.', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=800', nut: { cal: 420, fat: 14, pro: 12, carb: 62 } },
  { title: 'Chicken Caesar Wrap', cat: 'Lunch', diff: 'easy', prep: 10, cook: 15, serv: 2, tags: [], desc: 'All the flavors of a Caesar salad tucked into a warm tortilla.', img: 'https://images.unsplash.com/photo-1666819615040-eff5e52c778a?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', nut: { cal: 520, fat: 28, pro: 32, carb: 38 } },
  { title: 'Caprese Panini', cat: 'Lunch', diff: 'easy', prep: 5, cook: 10, serv: 1, tags: ['vegetarian'], desc: 'Fresh mozzarella, tomato, and basil on toasted ciabatta.', img: 'https://images.unsplash.com/photo-1528733918455-5a59687cedf0?auto=format&fit=crop&q=80&w=800', nut: { cal: 380, fat: 16, pro: 14, carb: 42 } },

  // Dinner
  { title: 'Margherita Pizza from Scratch', cat: 'Dinner', diff: 'medium', prep: 30, cook: 15, serv: 4, tags: ['vegetarian'], desc: 'Homemade dough topped with San Marzano tomatoes and fresh mozzarella.', img: 'https://plus.unsplash.com/premium_photo-1679924471066-dd984e92f395?q=80&w=764&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', nut: { cal: 280, fat: 10, pro: 12, carb: 36 } },
  { title: 'Spaghetti Carbonara', cat: 'Dinner', diff: 'medium', prep: 10, cook: 20, serv: 4, tags: [], desc: 'Authentic Roman carbonara with guanciale and Pecorino Romano.', img: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&q=80&w=800', nut: { cal: 480, fat: 24, pro: 18, carb: 52 } },
  { title: 'Butter Chicken (Murgh Makhani)', cat: 'Dinner', diff: 'medium', prep: 20, cook: 40, serv: 4, tags: ['gluten-free', 'spicy'], desc: 'Tender chicken in a velvety tomato-butter sauce with aromatic spices.', img: 'http://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', nut: { cal: 550, fat: 42, pro: 34, carb: 12 } },
  { title: 'Mushroom Risotto', cat: 'Dinner', diff: 'hard', prep: 10, cook: 35, serv: 4, tags: ['vegetarian', 'gluten-free'], desc: 'Creamy Arborio rice slowly stirred with porcini and Parmesan.', img: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&q=80&w=800', nut: { cal: 380, fat: 14, pro: 9, carb: 58 } },
  { title: 'Grilled Salmon with Lemon Dill', cat: 'Dinner', diff: 'easy', prep: 10, cook: 15, serv: 2, tags: ['healthy', 'gluten-free'], desc: 'Perfectly grilled salmon fillet with a bright lemon-dill sauce.', img: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&q=80&w=800', nut: { cal: 320, fat: 22, pro: 28, carb: 0 } },

  // Desserts
  { title: 'Classic Tiramisu', cat: 'Desserts', diff: 'medium', prep: 30, cook: 0, serv: 8, tags: ['vegetarian'], desc: 'Espresso-soaked ladyfingers layered with mascarpone cream.', img: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&q=80&w=800', nut: { cal: 420, fat: 28, pro: 6, carb: 38 } },
  { title: 'Chocolate Lava Cake', cat: 'Desserts', diff: 'medium', prep: 15, cook: 12, serv: 4, tags: ['vegetarian'], desc: 'Rich individual cakes with a molten chocolate center.', img: 'https://images.unsplash.com/photo-1673551490812-eaee2e9bf0ef?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', nut: { cal: 480, fat: 32, pro: 6, carb: 42 } },
  { title: 'Mango Sticky Rice', cat: 'Desserts', diff: 'easy', prep: 15, cook: 30, serv: 4, tags: ['vegan', 'gluten-free'], desc: 'Sweet coconut sticky rice served with fresh ripe mango slices.', img: 'https://images.unsplash.com/photo-1711161988375-da7eff032e45?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', nut: { cal: 350, fat: 12, pro: 4, carb: 62 } },

  // Snacks
  { title: 'Guacamole & Chips', cat: 'Snacks', diff: 'easy', prep: 10, cook: 0, serv: 4, tags: ['vegan', 'gluten-free', 'healthy'], desc: 'Fresh chunky guacamole with lime, cilantro, and jalapeño.', img: 'https://images.unsplash.com/photo-1541288097308-7b8e3f58c4c6?auto=format&fit=crop&q=80&w=800', nut: { cal: 280, fat: 22, pro: 4, carb: 18 } },
  { title: 'Hummus with Veggies', cat: 'Snacks', diff: 'easy', prep: 10, cook: 0, serv: 6, tags: ['vegan', 'gluten-free', 'healthy'], desc: 'Silky smooth chickpea hummus with tahini and lemon.', img: 'https://images.unsplash.com/photo-1548946522-4a313e8972a4?auto=format&fit=crop&q=80&w=800', nut: { cal: 180, fat: 9, pro: 6, carb: 12 } },

  // Beverages
  { title: 'Matcha Latte', cat: 'Beverages', diff: 'easy', prep: 5, cook: 0, serv: 1, tags: ['vegetarian', 'healthy'], desc: 'Ceremonial grade matcha whisked with steamed oat milk.', img: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&q=80&w=800', nut: { cal: 120, fat: 4, pro: 3, carb: 18 } },
  { title: 'Mango Lassi', cat: 'Beverages', diff: 'easy', prep: 5, cook: 0, serv: 2, tags: ['vegetarian', 'gluten-free'], desc: 'Creamy yogurt-based Indian mango smoothie with cardamom.', img: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=800', nut: { cal: 250, fat: 8, pro: 6, carb: 42 } },

  // Soups
  { title: 'Tom Yum Soup', cat: 'Soups', diff: 'medium', prep: 15, cook: 25, serv: 4, tags: ['gluten-free', 'spicy'], desc: 'Hot and sour Thai soup with shrimp and fragrant aromatics.', img: 'https://images.unsplash.com/photo-1548943487-a2e4e43b4853?auto=format&fit=crop&q=80&w=800', nut: { cal: 180, fat: 6, pro: 18, carb: 12 } },
  { title: 'Minestrone Soup', cat: 'Soups', diff: 'easy', prep: 15, cook: 30, serv: 6, tags: ['vegan', 'healthy'], desc: 'Hearty Italian vegetable soup with beans and pasta.', img: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&q=80&w=800', nut: { cal: 220, fat: 4, pro: 10, carb: 38 } },

  // Salads
  { title: 'Greek Salad', cat: 'Salads', diff: 'easy', prep: 15, cook: 0, serv: 4, tags: ['vegetarian', 'gluten-free', 'healthy'], desc: 'Crisp vegetables, olives, and feta in a lemon-oregano dressing.', img: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&q=80&w=800', nut: { cal: 250, fat: 18, pro: 6, carb: 12 } },
  { title: 'Thai Mango Salad', cat: 'Salads', diff: 'easy', prep: 15, cook: 0, serv: 2, tags: ['vegan', 'gluten-free'], desc: 'Shredded green mango with chili, peanuts, and lime dressing.', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=800', nut: { cal: 180, fat: 8, pro: 4, carb: 24 } },

  // Appetizers
  { title: 'Crispy Spring Rolls', cat: 'Appetizers', diff: 'medium', prep: 25, cook: 15, serv: 6, tags: ['vegan'], desc: 'Crunchy vegetable spring rolls with sweet chili dipping sauce.', img: 'https://plus.unsplash.com/premium_photo-1695756121533-3f60bee7ba7b?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', nut: { cal: 320, fat: 14, pro: 6, carb: 42 } },
  { title: 'Bruschetta al Pomodoro', cat: 'Appetizers', diff: 'easy', prep: 10, cook: 5, serv: 4, tags: ['vegetarian', 'vegan'], desc: 'Toasted bread topped with fresh tomatoes, basil, and olive oil.', img: 'https://images.unsplash.com/photo-1572656631137-7935297eff55?auto=format&fit=crop&q=80&w=800', nut: { cal: 150, fat: 6, pro: 4, carb: 22 } },

  // Baking
  { title: 'Banana Bread', cat: 'Baking', diff: 'easy', prep: 15, cook: 55, serv: 8, tags: ['vegetarian'], desc: 'Moist, tender banana bread with walnuts and a hint of cinnamon.', img: 'https://images.unsplash.com/photo-1632931057819-4eefffa8e007?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', nut: { cal: 280, fat: 12, pro: 4, carb: 42 } },
  { title: 'Cinnamon Rolls', cat: 'Baking', diff: 'medium', prep: 40, cook: 25, serv: 12, tags: ['vegetarian'], desc: 'Soft, pillowy rolls swirled with cinnamon sugar and cream cheese glaze.', img: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&q=80&w=800', nut: { cal: 350, fat: 16, pro: 5, carb: 48 } },
];

const ingredientsMapping = {
  'Classic Buttermilk Pancakes': [
    { name: 'All-purpose flour', quantity: '2', unit: 'cups' },
    { name: 'Buttermilk', quantity: '1.5', unit: 'cups' },
    { name: 'Eggs', quantity: '2', unit: 'large' },
    { name: 'Butter', quantity: '3', unit: 'tbsp' },
    { name: 'Baking powder', quantity: '2', unit: 'tsp' }
  ],
  'Avocado Toast with Poached Eggs': [
    { name: 'Avocado', quantity: '2', unit: 'ripe' },
    { name: 'Sourdough bread', quantity: '4', unit: 'slices' },
    { name: 'Eggs', quantity: '4', unit: 'large' },
    { name: 'Lemon juice', quantity: '1', unit: 'tbsp' }
  ],
  'Butter Chicken (Murgh Makhani)': [
    { name: 'Chicken breast', quantity: '500', unit: 'g' },
    { name: 'Tomato puree', quantity: '1', unit: 'cup' },
    { name: 'Heavy cream', quantity: '0.5', unit: 'cup' },
    { name: 'Butter', quantity: '50', unit: 'g' },
    { name: 'Garam masala', quantity: '1', unit: 'tsp' }
  ],
  'Spaghetti Carbonara': [
    { name: 'Spaghetti', quantity: '400', unit: 'g' },
    { name: 'Guanciale', quantity: '150', unit: 'g' },
    { name: 'Pecorino Romano', quantity: '50', unit: 'g' },
    { name: 'Egg yolks', quantity: '4', unit: 'large' }
  ]
};

const defaultIngredients = [
  { name: 'Main ingredient', quantity: '500', unit: 'g' },
  { name: 'Extra virgin olive oil', quantity: '2', unit: 'tbsp' },
  { name: 'Garlic cloves', quantity: '3', unit: 'minced' },
  { name: 'Sea salt', quantity: '1', unit: 'tsp' },
  { name: 'Black pepper', quantity: '0.5', unit: 'tsp' },
];

const comments = [
  'Absolutely delicious! My family loved it.',
  'Made this last night — turned out perfectly!',
  'Great recipe, added a bit more spice.',
  'Simple and tasty. Will make again.',
  'The best recipe I have found online!',
  'Perfect for a weeknight dinner.',
  'Love the flavor combination here.',
  'Restaurant quality at home!',
];

const seed = async () => {
  try {
    await connectDB();
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}), Category.deleteMany({}), Recipe.deleteMany({}),
      Rating.deleteMany({}), Comment.deleteMany({}),
    ]);

    // Create categories
    console.log('📁 Creating categories...');
    const catDocs = await Category.insertMany(categories);
    const catMap = {};
    catDocs.forEach(c => { catMap[c.name] = c._id; });

    // Create users with save() so pre-save hooks (password hashing) run
    console.log('👤 Creating users...');
    const userDocs = [];
    for (let idx = 0; idx < users.length; idx++) {
      const u = users[idx];
      const doc = await User.create({ ...u, username: u.email.split('@')[0] + idx });
      userDocs.push(doc);
    }
    const regularUsers = userDocs.filter(u => u.role === 'user');

    // Create recipes
    console.log('🍳 Creating recipes...');
    const recipeDocs = [];
    for (let i = 0; i < recipeTemplates.length; i++) {
      const t = recipeTemplates[i];
      const author = regularUsers[i % regularUsers.length];
      const recipe = await Recipe.create({
        title: t.title,
        description: t.desc,
        author: author._id,
        category: catMap[t.cat],
        tags: t.tags,
        images: [{ url: t.img, publicId: `seed-${i}` }],
        ingredients: ingredientsMapping[t.title] || defaultIngredients,
        instructions: `<h3>How to make ${t.title}</h3><p>Follow these simple steps to achieve a perfect result every time.</p><ol><li>Prepare all ingredients and preheat your cooking equipment.</li><li>Follow the traditional method for this dish, combining ingredients as directed.</li><li>Cook until done, adjusting seasoning to taste.</li><li>Plate beautifully and serve immediately.</li></ol>`,
        prepTime: t.prep,
        cookTime: t.cook,
        servings: t.serv,
        difficulty: t.diff,
        nutritionFacts: t.nut ? {
          calories: t.nut.cal,
          fat: t.nut.fat,
          protein: t.nut.pro,
          carbs: t.nut.carb
        } : { calories: 250, fat: 10, protein: 5, carbs: 30 },
        status: 'published',
        viewCount: Math.floor(Math.random() * 500) + 50,
      });
      recipeDocs.push(recipe);
    }

    // Create ratings
    console.log('⭐ Creating ratings...');
    for (const recipe of recipeDocs) {
      const numRatings = Math.floor(Math.random() * 4) + 2;
      const raters = regularUsers.filter(u => u._id.toString() !== recipe.author.toString());
      for (let i = 0; i < Math.min(numRatings, raters.length); i++) {
        const value = Math.floor(Math.random() * 2) + 4; // 4-5 stars for seed data aesthetics
        await Rating.create({ recipe: recipe._id, user: raters[i]._id, value });
      }
    }

    // Create comments
    console.log('💬 Creating comments...');
    for (const recipe of recipeDocs.slice(0, 15)) {
      const numComments = Math.floor(Math.random() * 3) + 1;
      const commenters = regularUsers.filter(u => u._id.toString() !== recipe.author.toString());
      for (let i = 0; i < Math.min(numComments, commenters.length); i++) {
        await Comment.create({
          recipe: recipe._id,
          author: commenters[i]._id,
          content: comments[Math.floor(Math.random() * comments.length)],
        });
      }
    }

    console.log(`\n✅ Seed complete!`);
    console.log(`   📁 ${catDocs.length} categories`);
    console.log(`   👤 ${userDocs.length} users`);
    console.log(`   🍳 ${recipeDocs.length} recipes with images`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
};

seed();

