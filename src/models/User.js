const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  savedCars: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Car' }],
  refreshToken: { type: String, default: null },
  isVerified: { type: Boolean, default: false },
  verifyCode: { type: String, default: null },
  resetPasswordCode: { type: String, default: null },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  delete obj.verifyCode;
  delete obj.resetPasswordCode;
  return obj;
};

module.exports = mongoose.model('User', userSchema);