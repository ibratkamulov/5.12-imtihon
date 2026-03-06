const User = require('../models/User');
const Car = require('../models/Car');
const Category = require('../models/Category');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// GET /profile
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('savedCars').populate({
      path: 'savedCars',
      populate: { path: 'category', select: 'name' }
    });

    let extra = {};
    if (user.role === 'admin') {
      const [categories, cars] = await Promise.all([
        Category.find({ createdBy: user._id }),
        Car.find({ createdBy: user._id }).populate('category', 'name'),
      ]);
      extra = { categories, cars };
    }

    successResponse(res, { user, ...extra });
  } catch (err) { next(err); }
};

// PUT /profile
const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (name) req.user.name = name;
    await req.user.save();
    successResponse(res, req.user, 'Profile updated');
  } catch (err) { next(err); }
};

// GET /profile/saved
const getSavedCars = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedCars',
      populate: { path: 'category', select: 'name image' }
    });
    successResponse(res, user.savedCars);
  } catch (err) { next(err); }
};

module.exports = { getProfile, updateProfile, getSavedCars };