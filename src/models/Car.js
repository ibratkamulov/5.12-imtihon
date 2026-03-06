const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  name: { type: String, required: true, trim: true },
  tanirovka: { type: String, enum: ['ha', 'yoq'], required: true },
  motor: { type: Number, required: true },
  year: { type: Number, required: true },
  color: { type: String, required: true, trim: true },
  distance: { type: Number, required: true },
  gearbox: { type: String, enum: ['mexanik', 'avtomat'], required: true },
  price: { type: Number, required: true },
  currency: { type: String, enum: ['uzs', 'usd'], default: 'uzs' }, 
  imageInterior: { type: String, required: true },
  imageExterior: { type: String, required: true },
  imageSide: { type: String, required: true },
  description: { type: String, trim: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Car', carSchema);