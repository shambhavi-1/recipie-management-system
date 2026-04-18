const { getEsClient, isEsAvailable } = require('../config/elasticsearch');
const { parsePagination } = require('../utils/paginate');

const INDEX = 'recipes';

/**
 * Index (create or update) a published recipe in Elasticsearch.
 * No-op if ES is unavailable.
 */
const indexRecipe = async (recipe) => {
  if (!isEsAvailable()) return;
  try {
    await getEsClient().index({
      index: INDEX,
      id: recipe._id.toString(),
      document: {
        title:       recipe.title,
        description: recipe.description,
        tags:        recipe.tags || [],
        category:    recipe.category?.toString() || recipe.category,
        difficulty:  recipe.difficulty,
        dietary:     recipe.dietary || [],
        avgRating:   recipe.avgRating,
        prepTime:    recipe.prepTime || 0,
        totalTime:   (recipe.prepTime ?? 0) + (recipe.cookTime ?? 0),
        viewCount:   recipe.viewCount,
        status:      recipe.status,
        createdAt:   recipe.createdAt,
      },
    });
  } catch (err) {
    console.warn('⚠️  ES indexRecipe failed:', err.message);
  }
};

/**
 * Remove a recipe from the Elasticsearch index.
 * No-op if ES is unavailable.
 */
const removeFromIndex = async (recipeId) => {
  if (!isEsAvailable()) return;
  try {
    await getEsClient().delete({ index: INDEX, id: recipeId.toString() });
  } catch { /* doc may not exist */ }
};

/**
 * Full-text search using Elasticsearch DSL.
 * Returns null IMMEDIATELY (< 1ms) if ES is unavailable — caller uses Mongo fallback.
 *
 * @returns {{ hits, total, page, limit } | null}
 */
const searchRecipes = async (query) => {
  // ⚡ Fast path: ES is known unavailable — skip entirely, no timeout wait
  if (!isEsAvailable()) return null;

  const { page, limit, skip } = parsePagination(query);

  const must = [];
  const filters = [{ term: { status: 'published' } }];

  if (query.search) {
    must.push({
      multi_match: {
        query: query.search,
        fields: ['title^3', 'description', 'tags^2'],
        fuzziness: 'AUTO',
      },
    });
  }

  if (query.category) filters.push({ term: { category: query.category } });
  if (query.difficulty) filters.push({ term: { difficulty: query.difficulty } });
  if (query.dietary) filters.push({ term: { dietary: query.dietary } });
  if (query.minRating) filters.push({ range: { avgRating: { gte: parseFloat(query.minRating) } } });
  if (query.maxTime)   filters.push({ range: { totalTime: { lte: parseInt(query.maxTime) } } });

  const sortMap = {
    '-avgRating': [{ avgRating: 'desc' }],
    rating:       [{ avgRating: 'desc' }],
    popular:      [{ viewCount: 'desc' }],
    trending:     [{ avgRating: 'desc' }, { viewCount: 'desc' }],
    prepTime:     [{ prepTime: 'asc' }],
    totalTime:    [{ totalTime: 'asc' }],
    newest:       [{ createdAt: 'desc' }],
  };
  const sort = sortMap[query.sort] || [{ createdAt: 'desc' }];

  try {
    const result = await getEsClient().search({
      index: INDEX,
      from: skip,
      size: limit,
      body: {
        query: { bool: { must, filter: filters } },
        sort,
      },
    });

    const hits  = result.hits.hits.map((h) => ({ _id: h._id, ...h._source }));
    const total = result.hits.total?.value ?? 0;

    return { hits, total, page, limit };
  } catch (err) {
    // Mark ES as unavailable so future calls skip immediately
    const { setEsUnavailable } = require('../config/elasticsearch');
    setEsUnavailable();
    console.warn('⚠️  ES search failed — falling back to MongoDB:', err.message);
    return null;
  }
};

module.exports = { indexRecipe, removeFromIndex, searchRecipes };
