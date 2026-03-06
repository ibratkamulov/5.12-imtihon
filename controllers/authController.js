const User = require('../models/User');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/token');
const { sendSuccess, sendError } = require('../utils/response');
const logger = require('../config/logger');

const register = async (req, res) => {
  const { fullName, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return sendError(res, 'Email allaqachon ro\'yxatdan o\'tgan', 409);

  const user = await User.create({ fullName, email, password });
  logger.info(`New user registered: ${email}`);
  sendSuccess(res, { user }, 'Muvaffaqiyatli ro\'yxatdan o\'tdingiz', 201);
};

const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return sendError(res, 'Email yoki parol noto\'g\'ri', 401);
  }

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  user.refreshToken = refreshToken;
  await user.save();

  logger.info(`User logged in: ${email}`);
  sendSuccess(res, { accessToken, refreshToken, user }, 'Muvaffaqiyatli kirildi');
};

const refreshToken = async (req, res) => {
  const { refreshToken: token } = req.body;
  if (!token) return sendError(res, 'Refresh token taqdim etilmadi', 401);

  const decoded = verifyRefreshToken(token);
  const user = await User.findById(decoded.id);

  if (!user || user.refreshToken !== token) {
    return sendError(res, 'Refresh token yaroqsiz', 401);
  }

  const accessToken = generateAccessToken(user._id, user.role);
  const newRefreshToken = generateRefreshToken(user._id);

  user.refreshToken = newRefreshToken;
  await user.save();

  sendSuccess(res, { accessToken, refreshToken: newRefreshToken });
};

const logout = async (req, res) => {
  req.user.refreshToken = null;
  await req.user.save();
  logger.info(`User logged out: ${req.user.email}`);
  sendSuccess(res, null, 'Muvaffaqiyatli chiqildi');
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) return sendError(res, 'Joriy parol noto\'g\'ri', 400);

  user.password = newPassword;
  await user.save();

  logger.info(`Password changed for user: ${user.email}`);
  sendSuccess(res, null, 'Parol muvaffaqiyatli o\'zgartirildi');
};

const getProfile = async (req, res) => {
  const user = await User.findById(req.user._id).populate('savedCars');
  sendSuccess(res, { user });
};

const updateProfile = async (req, res) => {
  const { fullName } = req.body;
  const user = await User.findByIdAndUpdate(req.user._id, { fullName }, { new: true, runValidators: true });
  sendSuccess(res, { user }, 'Profil yangilandi');
};

const toggleSavedCar = async (req, res) => {
  const { carId } = req.params;
  const user = await User.findById(req.user._id);

  const index = user.savedCars.indexOf(carId);
  if (index === -1) {
    user.savedCars.push(carId);
  } else {
    user.savedCars.splice(index, 1);
  }
  await user.save();

  const isSaved = index === -1;
  sendSuccess(res, { isSaved }, isSaved ? 'Saqlandi' : 'O\'chirildi');
};

module.exports = { register, login, refreshToken, logout, changePassword, getProfile, updateProfile, toggleSavedCar };
