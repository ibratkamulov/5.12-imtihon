const Car = require('../models/Car');
const Category = require('../models/Category');
const { sendSuccess, sendError } = require('../utils/response');
const logger = require('../config/logger');
const fs = require('fs');
const path = require('path');

const createCar = async (req, res) => {
  const files = req.files;
  if (!files?.imagesSide?.[0] || !files?.imagesFront?.[0] || !files?.imagesInterior?.[0] || !files?.modelImage?.[0]) {
    return sendError(res, 'Barcha 4 ta rasm yuklanishi kerak (imagesSide, imagesFront, imagesInterior, modelImage)', 400);
  }

  const category = await Category.findById(req.body.categoryId);
  if (!category) return sendError(res, 'Kategoriya topilmadi', 404);

  const car = await Car.create({
    category: req.body.categoryId,
    name: req.body.name,
    tanirovkasi: req.body.tanirovkasi,
    motor: req.body.motor,
    year: req.body.year,
    color: req.body.color,
    distance: req.body.distance,
    gearbox: req.body.gearbox,
    price: req.body.price,
    description: req.body.description,
    imagesSide: `/uploads/${files.imagesSide[0].filename}`,
    imagesFront: `/uploads/${files.imagesFront[0].filename}`,
    imagesInterior: `/uploads/${files.imagesInterior[0].filename}`,
    modelImage: `/uploads/${files.modelImage[0].filename}`,
    createdBy: req.user._id,
  });

  await car.populate('category', 'name image');
  logger.info(`Car created: ${car.name} by ${req.user.email}`);
  sendSuccess(res, { car }, 'Mashina muvaffaqiyatli qo\'shildi', 201);
};

const getAllCars = async (req, res) => {
  const cars = await Car.find().populate('category', 'name image').sort({ createdAt: -1 });
  sendSuccess(res, { cars });
};

const getCarById = async (req, res) => {
  const car = await Car.findById(req.params.id).populate('category', 'name image');
  if (!car) return sendError(res, 'Mashina topilmadi', 404);
  sendSuccess(res, { car });
};

const updateCar = async (req, res) => {
  const car = await Car.findById(req.params.id);
  if (!car) return sendError(res, 'Mashina topilmadi', 404);

  const imageFields = ['imagesSide', 'imagesFront', 'imagesInterior', 'modelImage'];
  for (const field of imageFields) {
    if (req.files?.[field]?.[0]) {
      const oldPath = path.join(__dirname, '..', car[field]);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      car[field] = `/uploads/${req.files[field][0].filename}`;
    }
  }

  const updatable = ['name', 'tanirovkasi', 'motor', 'year', 'color', 'distance', 'gearbox', 'price', 'description', 'categoryId'];
  for (const field of updatable) {
    if (req.body[field] !== undefined) {
      if (field === 'categoryId') car.category = req.body.categoryId;
      else car[field] = req.body[field];
    }
  }

  await car.save();
  await car.populate('category', 'name image');
  logger.info(`Car updated: ${car.name} by ${req.user.email}`);
  sendSuccess(res, { car }, 'Mashina yangilandi');
};

const deleteCar = async (req, res) => {
  const car = await Car.findById(req.params.id);
  if (!car) return sendError(res, 'Mashina topilmadi', 404);

  const imgFields = ['imagesSide', 'imagesFront', 'imagesInterior', 'modelImage'];
  for (const field of imgFields) {
    const filePath = path.join(__dirname, '..', car[field]);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

  await car.deleteOne();
  logger.info(`Car deleted: ${car.name} by ${req.user.email}`);
  sendSuccess(res, null, 'Mashina o\'chirildi');
};

module.exports = { createCar, getAllCars, getCarById, updateCar, deleteCar };
