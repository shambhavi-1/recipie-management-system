const router = require('express').Router();
const { getComments, addComment, deleteComment, flagComment } = require('../controllers/comment.controller');
const { protect } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate');
const { commentValidator } = require('../validators/comment.validator');

router.get('/:recipeId', getComments);
router.post('/:recipeId', protect, commentValidator, validate, addComment);
router.delete('/:id', protect, deleteComment);
router.patch('/:id/flag', protect, flagComment);

module.exports = router;
