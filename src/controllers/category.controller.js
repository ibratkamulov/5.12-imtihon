const Category = require('../models/Category');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const logger = require('../utils/logger');
const fs = require('fs');
const path = require('path');

// GET /categories
const getAll = async (req, res, next) => {
  try {
    const categories = await Category.find().populate('createdBy', 'name email');
    successResponse(res, categories);
  } catch (err) { next(err); }
};

// GET /categories/:id
const getOne = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id).populate('createdBy', 'name email');
    if (!category) return errorResponse(res, 'Category not found', 404);
    successResponse(res, category);
  } catch (err) { next(err); }
};

// POST /categories  (admin only)
const create = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!req.file) return errorResponse(res, 'Category image required', 400);

    const existing = await Category.findOne({ name: name.toUpperCase() });
    if (existing) {
      fs.unlinkSync(req.file.path);
      return errorResponse(res, 'Category with this name already exists', 409);
    }

    const category = await Category.create({
      name: name.toUpperCase(),
      image: req.file.path,
      createdBy: req.user._id,
    });
    logger.info(`Category created: ${name} by ${req.user.email}`);
    successResponse(res, category, 'Category created', 201);
  } catch (err) { next(err); }
};

// PUT /categories/:id  (admin only)
const update = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return errorResponse(res, 'Category not found', 404);

    if (req.body.name) {
      const nameUp = req.body.name.toUpperCase();
      const existing = await Category.findOne({ name: nameUp, _id: { $ne: req.params.id } });
      if (existing) return errorResponse(res, 'Category name already taken', 409);
      category.name = nameUp;
    }

    if (req.file) {
      if (fs.existsSync(category.image)) fs.unlinkSync(category.image);
      category.image = req.file.path;
    }

    await category.save();
    logger.info(`Category updated: ${category.name}`);
    successResponse(res, category, 'Category updated');
  } catch (err) { next(err); }
};

// DELETE /categories/:id  (admin only)
const remove = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return errorResponse(res, 'Category not found', 404);
    if (fs.existsSync(category.image)) fs.unlinkSync(category.image);
    await category.deleteOne();
    logger.info(`Category deleted: ${category.name}`);
    successResponse(res, null, 'Category deleted');
  } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, update, remove };