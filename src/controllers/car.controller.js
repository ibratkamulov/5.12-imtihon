const Car = require('../models/Car');
const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const logger = require('../utils/logger');
const fs = require('fs');

// GET /cars  (all cars)
const getAll = async (req, res, next) => {
  try {
    const { category, gearbox, minPrice, maxPrice, year } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (gearbox) filter.gearbox = gearbox;
    if (year) filter.year = year;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    const cars = await Car.find(filter)
      .populate('category', 'name image')
      .populate('createdBy', 'name');
    successResponse(res, cars);
  } catch (err) { next(err); }
};

// GET /cars/category/:categoryId  (cars by category)
const getByCategoryId = async (req, res, next) => {
  try {
    const cars = await Car.find({ category: req.params.categoryId })
      .populate('category', 'name image')
      .populate('createdBy', 'name');
    successResponse(res, cars);
  } catch (err) { next(err); }
};

// GET /cars/:id
const getOne = async (req, res, next) => {
  try {
    const car = await Car.findById(req.params.id)
      .populate('category', 'name image')
      .populate('createdBy', 'name');
    if (!car) return errorResponse(res, 'Car not found', 404);
    successResponse(res, car);
  } catch (err) { next(err); }
};

// POST /cars  (admin only)
const create = async (req, res, next) => {
  try {
    const files = req.files;
    if (!files || !files.imageSide || !files.imageExterior || !files.imageInterior) {
      return errorResponse(res, 'All 3 images required (imageSide, imageExterior, imageInterior)', 400);
    }
    const car = await Car.create({
      ...req.body,
      motor: Number(req.body.motor),
      year: Number(req.body.year),
      distance: Number(req.body.distance),
      price: Number(req.body.price),
      imageSide: files.imageSide[0].path,
      imageExterior: files.imageExterior[0].path,
      imageInterior: files.imageInterior[0].path,
      createdBy: req.user._id,
    });
    logger.info(`Car created: ${car.name} by ${req.user.email}`);
    successResponse(res, car, 'Car created', 201);
  } catch (err) { next(err); }
};

// PUT /cars/:id  (admin only)
const update = async (req, res, next) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return errorResponse(res, 'Car not found', 404);

    const fields = ['category', 'name', 'tanirovka', 'motor', 'year', 'color', 'distance', 'gearbox', 'price', 'description'];
    fields.forEach((f) => { if (req.body[f] !== undefined) car[f] = req.body[f]; });

    if (req.files) {
      ['imageSide', 'imageExterior', 'imageInterior'].forEach((imgField) => {
        if (req.files[imgField]) {
          if (fs.existsSync(car[imgField])) fs.unlinkSync(car[imgField]);
          car[imgField] = req.files[imgField][0].path;
        }
      });
    }

    await car.save();
    logger.info(`Car updated: ${car.name}`);
    successResponse(res, car, 'Car updated');
  } catch (err) { next(err); }
};

// DELETE /cars/:id  (admin only)
const remove = async (req, res, next) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return errorResponse(res, 'Car not found', 404);
    ['imageSide', 'imageExterior', 'imageInterior'].forEach((f) => {
      if (fs.existsSync(car[f])) fs.unlinkSync(car[f]);
    });
    await car.deleteOne();
    logger.info(`Car deleted: ${car.name}`);
    successResponse(res, null, 'Car deleted');
  } catch (err) { next(err); }
};

// POST /cars/:id/save  (user - save/unsave car)
const toggleSave = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const carId = req.params.id;
    const car = await Car.findById(carId);
    if (!car) return errorResponse(res, 'Car not found', 404);

    const idx = user.savedCars.indexOf(carId);
    let message;
    if (idx === -1) {
      user.savedCars.push(carId);
      message = 'Car saved';
    } else {
      user.savedCars.splice(idx, 1);
      message = 'Car removed from saved';
    }
    await user.save();
    successResponse(res, { savedCars: user.savedCars }, message);
  } catch (err) { next(err); }
};

module.exports = { getAll, getByCategoryId, getOne, create, update, remove, toggleSave };