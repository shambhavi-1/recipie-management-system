/**
 * Simple Recipe Seeder - Just adds recipes to explore page
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Recipe = require('../models/Recipe.model');
const Category = require('../models/Category.model');
const User = require('../models/User.model');
const connectDB = require('../config/db');

const recipes = [
  {
    title: 'Spaghetti Carbonara',
    description: 'Classic Italian pasta with eggs, cheese, pancetta, and black pepper',
    categoryName: 'Dinner',
    tags: ['italian', 'pasta', 'quick'],
    image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800',
    prepTime: 10,
    cookTime: 20,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { name: 'Spaghetti', quantity: 400, unit: 'g' },
      { name: 'Pancetta', quantity: 150, unit: 'g' },
      { name: 'Eggs', quantity: 3, unit: 'large' },
      { name: 'Parmesan', quantity: 50, unit: 'g' },
    ],
    instructions: 'Boil pasta. Cook pancetta. Mix eggs and cheese. Combine all.'
  },
  {
    title: 'Chicken Tikka Masala',
    description: 'Creamy and flavorful Indian curry with tender chicken',
    categoryName: 'Dinner',
    tags: ['indian', 'curry', 'spicy'],
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800',
    prepTime: 30,
    cookTime: 40,
    servings: 4,
    difficulty: 'medium',
    ingredients: [
      { name: 'Chicken breast', quantity: 500, unit: 'g' },
      { name: 'Yogurt', quantity: 200, unit: 'g' },
      { name: 'Tomato puree', quantity: 400, unit: 'g' },
      { name: 'Cream', quantity: 100, unit: 'ml' },
    ],
    instructions: 'Marinate chicken. Grill. Make sauce. Combine and simmer.'
  },
  {
    title: 'Avocado Toast',
    description: 'Simple and nutritious breakfast with mashed avocado',
    categoryName: 'Breakfast',
    tags: ['healthy', 'quick', 'vegetarian'],
    image: 'https://images.unsplash.com/photo-1603046891726-36bfd957e0bf?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    prepTime: 5,
    cookTime: 5,
    servings: 1,
    difficulty: 'easy',
    ingredients: [
      { name: 'Bread', quantity: 2, unit: 'slices' },
      { name: 'Avocado', quantity: 1, unit: 'ripe' },
      { name: 'Lemon juice', quantity: 1, unit: 'tbsp' },
      { name: 'Salt', quantity: 1, unit: 'pinch' },
    ],
    instructions: 'Toast bread. Mash avocado with lemon. Spread. Season.'
  },
  {
    title: 'Greek Salad',
    description: 'Fresh Mediterranean salad with feta and olives',
    categoryName: 'Lunch',
    tags: ['healthy', 'salad', 'mediterranean'],
    image: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800',
    prepTime: 15,
    cookTime: 0,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { name: 'Cucumber', quantity: 1, unit: 'large' },
      { name: 'Tomatoes', quantity: 4, unit: 'ripe' },
      { name: 'Feta cheese', quantity: 200, unit: 'g' },
      { name: 'Olives', quantity: 100, unit: 'g' },
    ],
    instructions: 'Chop vegetables. Add feta and olives. Dress with olive oil.'
  },
  {
    title: 'Beef Tacos',
    description: 'Mexican street food with seasoned beef and fresh toppings',
    categoryName: 'Dinner',
    tags: ['mexican', 'beef', 'quick'],
    image: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=800',
    prepTime: 15,
    cookTime: 20,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { name: 'Ground beef', quantity: 500, unit: 'g' },
      { name: 'Taco shells', quantity: 12, unit: 'pcs' },
      { name: 'Lettuce', quantity: 1, unit: 'head' },
      { name: 'Cheese', quantity: 200, unit: 'g' },
    ],
    instructions: 'Cook beef with spices. Fill shells. Add toppings.'
  },
  {
    title: 'Chocolate Brownies',
    description: 'Rich and fudgy chocolate brownies',
    categoryName: 'Dessert',
    tags: ['baking', 'chocolate', 'sweet'],
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800',
    prepTime: 20,
    cookTime: 30,
    servings: 16,
    difficulty: 'medium',
    ingredients: [
      { name: 'Chocolate', quantity: 200, unit: 'g' },
      { name: 'Butter', quantity: 150, unit: 'g' },
      { name: 'Sugar', quantity: 200, unit: 'g' },
      { name: 'Flour', quantity: 100, unit: 'g' },
    ],
    instructions: 'Melt chocolate. Mix ingredients. Bake at 180C for 30 min.'
  },
  {
    title: 'Caesar Salad',
    description: 'Classic romaine salad with creamy dressing and croutons',
    categoryName: 'Lunch',
    tags: ['salad', 'classic', 'quick'],
    image: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=800',
    prepTime: 15,
    cookTime: 5,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { name: 'Romaine lettuce', quantity: 2, unit: 'heads' },
      { name: 'Croutons', quantity: 100, unit: 'g' },
      { name: 'Parmesan', quantity: 50, unit: 'g' },
      { name: 'Caesar dressing', quantity: 100, unit: 'ml' },
    ],
    instructions: 'Chop lettuce. Add croutons and cheese. Toss with dressing.'
  },
  {
    title: 'Sushi Rolls',
    description: 'Homemade maki rolls with fresh fish and vegetables',
    categoryName: 'Dinner',
    tags: ['japanese', 'seafood', 'healthy'],
    image: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=800',
    prepTime: 45,
    cookTime: 30,
    servings: 4,
    difficulty: 'hard',
    ingredients: [
      { name: 'Sushi rice', quantity: 300, unit: 'g' },
      { name: 'Nori sheets', quantity: 5, unit: 'pcs' },
      { name: 'Salmon', quantity: 200, unit: 'g' },
      { name: 'Cucumber', quantity: 1, unit: 'pc' },
    ],
    instructions: 'Cook rice. Layer on nori. Add fillings. Roll and slice.'
  },
  {
    title: 'Pancakes',
    description: 'Fluffy breakfast pancakes with maple syrup',
    categoryName: 'Breakfast',
    tags: ['breakfast', 'sweet', 'quick'],
    image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800',
    prepTime: 10,
    cookTime: 20,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { name: 'Flour', quantity: 200, unit: 'g' },
      { name: 'Milk', quantity: 300, unit: 'ml' },
      { name: 'Eggs', quantity: 2, unit: 'large' },
      { name: 'Baking powder', quantity: 2, unit: 'tsp' },
    ],
    instructions: 'Mix dry and wet separately. Combine. Cook on griddle.'
  },
  {
    title: 'Mushroom Risotto',
    description: 'Creamy Italian rice dish with mushrooms',
    categoryName: 'Dinner',
    tags: ['italian', 'vegetarian', 'rice'],
    image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=800',
    prepTime: 15,
    cookTime: 35,
    servings: 4,
    difficulty: 'medium',
    ingredients: [
      { name: 'Arborio rice', quantity: 300, unit: 'g' },
      { name: 'Mushrooms', quantity: 300, unit: 'g' },
      { name: 'Vegetable stock', quantity: 1, unit: 'liter' },
      { name: 'Parmesan', quantity: 50, unit: 'g' },
    ],
    instructions: 'Saute mushrooms. Toast rice. Add stock gradually. Finish with cheese.'
  },
  {
    title: 'Grilled Salmon',
    description: 'Perfectly grilled salmon with lemon and herbs',
    categoryName: 'Dinner',
    tags: ['healthy', 'seafood', 'quick'],
    image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800',
    prepTime: 10,
    cookTime: 15,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { name: 'Salmon fillets', quantity: 4, unit: 'pcs' },
      { name: 'Lemon', quantity: 1, unit: 'pc' },
      { name: 'Dill', quantity: 2, unit: 'tbsp' },
      { name: 'Olive oil', quantity: 2, unit: 'tbsp' },
    ],
    instructions: 'Season salmon. Grill 6-7 min per side. Add lemon and herbs.'
  },
  {
    title: 'French Toast',
    description: 'Sweet breakfast with egg-battered bread',
    categoryName: 'Breakfast',
    tags: ['breakfast', 'sweet', 'quick'],
    image: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=800',
    prepTime: 10,
    cookTime: 15,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { name: 'Bread', quantity: 8, unit: 'slices' },
      { name: 'Eggs', quantity: 4, unit: 'large' },
      { name: 'Milk', quantity: 100, unit: 'ml' },
      { name: 'Cinnamon', quantity: 1, unit: 'tsp' },
    ],
    instructions: 'Mix eggs and milk. Dip bread. Fry until golden.'
  },
  {
    title: 'Tomato Soup',
    description: 'Comforting homemade tomato soup with basil',
    categoryName: 'Lunch',
    tags: ['soup', 'vegetarian', 'healthy'],
    image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800',
    prepTime: 15,
    cookTime: 30,
    servings: 6,
    difficulty: 'easy',
    ingredients: [
      { name: 'Tomatoes', quantity: 1, unit: 'kg' },
      { name: 'Onion', quantity: 1, unit: 'large' },
      { name: 'Garlic', quantity: 3, unit: 'cloves' },
      { name: 'Basil', quantity: 1, unit: 'bunch' },
    ],
    instructions: 'Saute onion and garlic. Add tomatoes. Simmer. Blend with basil.'
  },
  {
    title: 'Steak Frites',
    description: 'Classic steak with crispy French fries',
    categoryName: 'Dinner',
    tags: ['beef', 'french', 'classic'],
    image: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=800',
    prepTime: 20,
    cookTime: 30,
    servings: 2,
    difficulty: 'medium',
    ingredients: [
      { name: 'Ribeye steak', quantity: 400, unit: 'g' },
      { name: 'Potatoes', quantity: 500, unit: 'g' },
      { name: 'Butter', quantity: 30, unit: 'g' },
      { name: 'Thyme', quantity: 2, unit: 'sprigs' },
    ],
    instructions: 'Fry potatoes twice. Sear steak with butter and thyme.'
  },
  {
    title: 'Smoothie Bowl',
    description: 'Refreshing fruit smoothie in a bowl with toppings',
    categoryName: 'Breakfast',
    tags: ['healthy', 'vegan', 'quick'],
    image: 'https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?w=800',
    prepTime: 10,
    cookTime: 0,
    servings: 1,
    difficulty: 'easy',
    ingredients: [
      { name: 'Frozen berries', quantity: 200, unit: 'g' },
      { name: 'Banana', quantity: 1, unit: 'pc' },
      { name: 'Almond milk', quantity: 100, unit: 'ml' },
      { name: 'Granola', quantity: 50, unit: 'g' },
    ],
    instructions: 'Blend berries, banana, milk. Pour in bowl. Top with granola.'
  },
  {
    title: 'Chicken Wings',
    description: 'Crispy baked chicken wings with spicy sauce',
    categoryName: 'Appetizer',
    tags: ['chicken', 'spicy', 'party'],
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=800',
    prepTime: 15,
    cookTime: 45,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { name: 'Chicken wings', quantity: 1, unit: 'kg' },
      { name: 'Hot sauce', quantity: 100, unit: 'ml' },
      { name: 'Butter', quantity: 50, unit: 'g' },
      { name: 'Garlic powder', quantity: 1, unit: 'tbsp' },
    ],
    instructions: 'Bake wings at 200C for 45 min. Toss in sauce with butter.'
  },
  {
    title: 'Pad Thai',
    description: 'Thai stir-fried noodles with shrimp',
    categoryName: 'Dinner',
    tags: ['thai', 'noodles', 'seafood'],
    image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=800',
    prepTime: 25,
    cookTime: 15,
    servings: 4,
    difficulty: 'medium',
    ingredients: [
      { name: 'Rice noodles', quantity: 250, unit: 'g' },
      { name: 'Shrimp', quantity: 300, unit: 'g' },
      { name: 'Eggs', quantity: 2, unit: 'large' },
      { name: 'Bean sprouts', quantity: 100, unit: 'g' },
    ],
    instructions: 'Soak noodles. Stir-fry shrimp and eggs. Add noodles and sauce.'
  },
  {
    title: 'Apple Pie',
    description: 'Classic American pie with spiced apple filling',
    categoryName: 'Dessert',
    tags: ['baking', 'pie', 'american'],
    image: 'https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?w=800',
    prepTime: 45,
    cookTime: 60,
    servings: 8,
    difficulty: 'medium',
    ingredients: [
      { name: 'Apples', quantity: 6, unit: 'large' },
      { name: 'Pie crust', quantity: 2, unit: 'pcs' },
      { name: 'Sugar', quantity: 150, unit: 'g' },
      { name: 'Cinnamon', quantity: 1, unit: 'tsp' },
    ],
    instructions: 'Slice apples. Mix with sugar and spice. Fill crust. Bake 60 min.'
  },
  {
    title: 'Shakshuka',
    description: 'Eggs poached in spicy tomato sauce',
    categoryName: 'Breakfast',
    tags: ['eggs', 'spicy', 'mediterranean'],
    image: 'https://images.unsplash.com/photo-1590412200988-a436970781fa?w=800',
    prepTime: 15,
    cookTime: 25,
    servings: 4,
    difficulty: 'easy',
    ingredients: [
      { name: 'Eggs', quantity: 6, unit: 'large' },
      { name: 'Tomatoes', quantity: 800, unit: 'g' },
      { name: 'Peppers', quantity: 2, unit: 'pcs' },
      { name: 'Cumin', quantity: 1, unit: 'tsp' },
    ],
    instructions: 'Saute peppers. Add tomatoes and spices. Poach eggs in sauce.'
  },
  {
    title: 'Tiramisu',
    description: 'Italian coffee-flavored dessert',
    categoryName: 'Dessert',
    tags: ['italian', 'coffee', 'no-bake'],
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800',
    prepTime: 30,
    cookTime: 0,
    servings: 8,
    difficulty: 'medium',
    ingredients: [
      { name: 'Mascarpone', quantity: 500, unit: 'g' },
      { name: 'Espresso', quantity: 300, unit: 'ml' },
      { name: 'Ladyfingers', quantity: 200, unit: 'g' },
      { name: 'Cocoa powder', quantity: 2, unit: 'tbsp' },
    ],
    instructions: 'Dip ladyfingers in coffee. Layer with mascarpone cream. Dust with cocoa.'
  }
];

async function seedItems() {
  try {
    await connectDB();
    console.log('🌱 Seeding recipes...\n');

    // Get or create admin user
    let admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      console.log('Creating admin user...');
      admin = await User.create({
        displayName: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin',
        status: 'active'
      });
    }
    console.log('Admin:', admin.displayName);

    // Get categories
    const categories = await Category.find();
    const categoryMap = {};
    categories.forEach(c => {
      categoryMap[c.name] = c._id;
    });
    console.log('Categories found:', categories.length);

    // Clear existing recipes
    await Recipe.deleteMany({});
    console.log('Cleared existing recipes\n');

    // Create recipes
    let count = 0;
    for (const r of recipes) {
      const categoryId = categoryMap[r.categoryName] || categories[0]?._id;
      if (!categoryId) {
        console.log(`⚠️ No category for ${r.title}, skipping`);
        continue;
      }

      await Recipe.create({
        title: r.title,
        description: r.description,
        author: admin._id,
        category: categoryId,
        tags: r.tags,
        images: [{ url: r.image, publicId: `seed-${count}` }],
        ingredients: r.ingredients.map(i => ({
          name: i.name,
          quantity: i.quantity,
          unit: i.unit
        })),
        instructions: `<p>${r.instructions}</p>`,
        prepTime: r.prepTime,
        cookTime: r.cookTime,
        servings: r.servings,
        difficulty: r.difficulty,
        status: 'published',
        viewCount: Math.floor(Math.random() * 500) + 50,
        avgRating: (Math.random() * 1.5 + 3.5).toFixed(1),
        ratingCount: Math.floor(Math.random() * 20) + 5
      });
      count++;
      console.log(`✅ Created: ${r.title}`);
    }

    console.log(`\n✨ Done! Created ${count} recipes`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

seedItems();
