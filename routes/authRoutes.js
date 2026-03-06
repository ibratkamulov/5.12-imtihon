const router = require('express').Router();
const { authenticate } = require('../middlewares/auth');
const { validate, registerSchema, loginSchema, changePasswordSchema } = require('../utils/validation');
const {
  register, login, refreshToken, logout,
  changePassword, getProfile, updateProfile, toggleSavedCar
} = require('../controllers/authController');

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/refresh-token', refreshToken);

router.use(authenticate);
router.post('/logout', logout);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/change-password', validate(changePasswordSchema), changePassword);
router.post('/saved/:carId', toggleSavedCar);

module.exports = router;
