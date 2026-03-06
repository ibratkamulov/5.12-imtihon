const Joi = require('joi');

const registerSchema = Joi.object({
  fullName: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).required(),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

const categorySchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
});

const carSchema = Joi.object({
  categoryId: Joi.string().required(),
  name: Joi.string().min(2).max(100).required(),
  tanirovkasi: Joi.string().valid('Ha', "Yo'q").required(),
  motor: Joi.number().positive().required(),
  year: Joi.number().integer().min(1900).max(new Date().getFullYear() + 1).required(),
  color: Joi.string().required(),
  distance: Joi.number().min(0).required(),
  gearbox: Joi.string().valid('Avtomat karobka', 'Mexanik karobka').required(),
  price: Joi.number().positive().required(),
  description: Joi.string().required(),
});

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const message = error.details.map((d) => d.message).join(', ');
    return res.status(400).json({ success: false, message });
  }
  next();
};

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  categorySchema,
  carSchema,
};
