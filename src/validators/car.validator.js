const Joi = require('joi');

const carSchema = Joi.object({
  category: Joi.string().hex().length(24).required(),
  name: Joi.string().min(2).max(100).required(),
  tanirovka: Joi.string().valid('ha', 'yoq').required(),
  motor: Joi.number().positive().required(),
  year: Joi.number().min(1990).max(new Date().getFullYear() + 1).required(),
  color: Joi.string().min(2).max(30).required(),
  distance: Joi.number().min(0).required(),
  gearbox: Joi.string().valid('mexanik', 'avtomat').required(),
  price: Joi.number().positive().required(),
  currency: Joi.string().valid('uzs', 'usd').required(),
  description: Joi.string().max(1000).optional(),
});

const carUpdateSchema = carSchema.fork(
  ['category', 'name', 'tanirovka', 'motor', 'year', 'color', 'distance', 'gearbox', 'price', 'currency'],
  (field) => field.optional()
);

module.exports = { carSchema, carUpdateSchema };