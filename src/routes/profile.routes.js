const router = require('express').Router();
const ctrl = require('../controllers/profile.controller');
const { authenticate } = require('../middlewares/auth.middleware');

router.get('/', authenticate, ctrl.getProfile);
router.put('/', authenticate, ctrl.updateProfile);
router.get('/saved', authenticate, ctrl.getSavedCars);

module.exports = router;