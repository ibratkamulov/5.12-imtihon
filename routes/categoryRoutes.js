const router = require('express').Router();
const { authenticate, adminOnly } = require('../middlewares/auth');
const upload = require('../utils/upload');
const { validate, categorySchema } = require('../utils/validation');
const {
  createCategory, getAllCategories, getCategoryById,
  updateCategory, deleteCategory, getCarsByCategory
} = require('../controllers/categoryController');

// Public routes
router.get('/', getAllCategories);
router.get('/:id', getCategoryById);
router.get('/:id/cars', getCarsByCategory);

// Admin only routes
router.use(authenticate, adminOnly);
router.post('/', upload.single('image'), createCategory);
router.put('/:id', upload.single('image'), updateCategory);
router.delete('/:id', deleteCategory);

module.exports = router;
