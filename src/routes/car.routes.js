const router = require('express').Router();
const ctrl = require('../controllers/car.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');
const { uploadCar } = require('../utils/multer');

const carImages = uploadCar.fields([
  { name: 'imageSide', maxCount: 1 },
  { name: 'imageExterior', maxCount: 1 },
  { name: 'imageInterior', maxCount: 1 },
]);

router.get('/', ctrl.getAll);
router.get('/category/:categoryId', ctrl.getByCategoryId);
router.get('/:id', ctrl.getOne);
router.post('/', authenticate, isAdmin, carImages, ctrl.create);
router.put('/:id', authenticate, isAdmin, carImages, ctrl.update);
router.delete('/:id', authenticate, isAdmin, ctrl.remove);
router.post('/:id/save', authenticate, ctrl.toggleSave);

module.exports = router;