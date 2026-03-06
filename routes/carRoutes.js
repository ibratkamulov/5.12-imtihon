const router = require('express').Router();
const { authenticate, adminOnly } = require('../middlewares/auth');
const upload = require('../utils/upload');
const { validate, carSchema } = require('../utils/validation');
const { createCar, getAllCars, getCarById, updateCar, deleteCar } = require('../controllers/carController');

const carImages = upload.fields([
  { name: 'imagesSide', maxCount: 1 },
  { name: 'imagesFront', maxCount: 1 },
  { name: 'imagesInterior', maxCount: 1 },
  { name: 'modelImage', maxCount: 1 },
]);

// Public routes
router.get('/', getAllCars);
router.get('/:id', getCarById);

// Admin only routes
router.use(authenticate, adminOnly);
router.post('/', carImages, createCar);
router.put('/:id', carImages, updateCar);
router.delete('/:id', deleteCar);

module.exports = router;
