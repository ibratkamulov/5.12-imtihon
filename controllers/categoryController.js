const Category = require('../models/Category');
const Car = require('../models/Car');
const { sendSuccess, sendError } = require('../utils/response');
const logger = require('../config/logger');
const fs = require('fs');
const path = require('path');

const createCategory = async (req, res) => {
  const { name } = req.body;
  if (!req.file) return sendError(res, 'Rasm yuklanmadi', 400);

  const existing = await Category.findOne({ name: name.toUpperCase() });
  if (existing) {
    fs.unlinkSync(req.file.path);
    return sendError(res, 'Bu brend nomi allaqachon mavjud', 409);
  }

  const category = await Category.create({
    name,
    image: `/uploads/${req.file.filename}`,
    createdBy: req.user._id,
  });

  logger.info(`Category created: ${name} by ${req.user.email}`);
  sendSuccess(res, { category }, 'Kategoriya muvaffaqiyatli qo\'shildi', 201);
};

const getAllCategories = async (req, res) => {
  const categories = await Category.find().sort({ createdAt: -1 });
  sendSuccess(res, { categories });
};

const getCategoryById = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return sendError(res, 'Kategoriya topilmadi', 404);
  sendSuccess(res, { category });
};

const updateCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return sendError(res, 'Kategoriya topilmadi', 404);

  if (req.body.name) {
    const existing = await Category.findOne({ name: req.body.name.toUpperCase(), _id: { $ne: req.params.id } });
    if (existing) return sendError(res, 'Bu brend nomi allaqachon mavjud', 409);
    category.name = req.body.name;
  }

  if (req.file) {
    const oldPath = path.join(__dirname, '..', category.image);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    category.image = `/uploads/${req.file.filename}`;
  }

  await category.save();
  logger.info(`Category updated: ${category.name} by ${req.user.email}`);
  sendSuccess(res, { category }, 'Kategoriya yangilandi');
};

const deleteCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return sendError(res, 'Kategoriya topilmadi', 404);

  await Car.deleteMany({ category: req.params.id });

  const imgPath = path.join(__dirname, '..', category.image);
  if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);

  await category.deleteOne();
  logger.info(`Category deleted: ${category.name} by ${req.user.email}`);
  sendSuccess(res, null, 'Kategoriya o\'chirildi');
};

// Get all cars by category
const getCarsByCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return sendError(res, 'Kategoriya topilmadi', 404);

  const cars = await Car.find({ category: req.params.id }).populate('category', 'name image');
  sendSuccess(res, { category, cars });
};

module.exports = { createCategory, getAllCategories, getCategoryById, updateCategory, deleteCategory, getCarsByCategory };
