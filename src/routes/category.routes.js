const router = require('express').Router();
const ctrl = require('../controllers/category.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');
const { uploadCategory } = require('../utils/multer');

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/', authenticate, isAdmin, uploadCategory.single('image'), ctrl.create);
router.put('/:id', authenticate, isAdmin, uploadCategory.single('image'), ctrl.update);
router.delete('/:id', authenticate, isAdmin, ctrl.remove);

module.exports = router;