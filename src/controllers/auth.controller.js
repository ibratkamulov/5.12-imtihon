const User = require('../models/User');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const logger = require('../utils/logger');

const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

// POST /auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return errorResponse(res, 'Email already registered', 409);

    const verifyCode = generateCode();
    const user = await User.create({ name, email, password, verifyCode });
    logger.info(`New user registered: ${email}`);
    // In production: send email with verifyCode
    successResponse(res, { email }, `Registered. Verify code (dev): ${verifyCode}`, 201);
  } catch (err) { next(err); }
};

// POST /auth/verify
const verify = async (req, res, next) => {
  try {
    const { email, code } = req.body;
    const user = await User.findOne({ email });
    if (!user) return errorResponse(res, 'User not found', 404);
    if (user.verifyCode !== code) return errorResponse(res, 'Invalid verification code', 400);
    user.isVerified = true;
    user.verifyCode = null;
    await user.save();
    successResponse(res, null, 'Email verified successfully');
  } catch (err) { next(err); }
};

// POST /auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return errorResponse(res, 'Invalid credentials', 401);
    if (!user.isVerified) return errorResponse(res, 'Please verify your email first', 403);
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return errorResponse(res, 'Invalid credentials', 401);

    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id });
    user.refreshToken = refreshToken;
    await user.save();

    logger.info(`User logged in: ${email}`);
    successResponse(res, { accessToken, refreshToken, user });
  } catch (err) { next(err); }
};

// POST /auth/refresh
const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) return errorResponse(res, 'Refresh token required', 401);
    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== token) return errorResponse(res, 'Invalid refresh token', 401);

    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const newRefreshToken = generateRefreshToken({ id: user._id });
    user.refreshToken = newRefreshToken;
    await user.save();

    successResponse(res, { accessToken, refreshToken: newRefreshToken });
  } catch (err) { next(err); }
};

// POST /auth/logout
const logout = async (req, res, next) => {
  try {
    req.user.refreshToken = null;
    await req.user.save();
    logger.info(`User logged out: ${req.user.email}`);
    successResponse(res, null, 'Logged out successfully');
  } catch (err) { next(err); }
};

// POST /auth/forgot-password
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return errorResponse(res, 'User not found', 404);
    const code = generateCode();
    user.resetPasswordCode = code;
    await user.save();
    // In production: send email with code
    successResponse(res, null, `Reset code (dev): ${code}`);
  } catch (err) { next(err); }
};

// POST /auth/reset-password
const resetPassword = async (req, res, next) => {
  try {
    const { email, code, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user) return errorResponse(res, 'User not found', 404);
    if (user.resetPasswordCode !== code) return errorResponse(res, 'Invalid code', 400);
    user.password = newPassword;
    user.resetPasswordCode = null;
    await user.save();
    successResponse(res, null, 'Password reset successfully');
  } catch (err) { next(err); }
};

// PUT /auth/change-password
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return errorResponse(res, 'Current password is wrong', 400);
    user.password = newPassword;
    await user.save();
    successResponse(res, null, 'Password changed successfully');
  } catch (err) { next(err); }
};

module.exports = { register, verify, login, refreshToken, logout, forgotPassword, resetPassword, changePassword };