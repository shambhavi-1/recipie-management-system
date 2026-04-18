/**
 * Canonical room naming — import this everywhere to avoid typos.
 */

const Rooms = {
  /** Personal notifications + events for a specific user */
  user: (userId) => `user:${userId}`,

  /** All connected admins receive pending/flag events */
  admin: () => 'room:admin',

  /** Cook-mode room scoped to a recipe (future feature) */
  cook: (recipeId) => `cook:${recipeId}`,
};

module.exports = Rooms;
