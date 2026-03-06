const mongoose = require('mongoose');

const carSchema = new mongoose.Schema(
  {
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    name: { type: String, required: true, trim: true },
    tanirovkasi: { type: String, enum: ['Ha', "Yo'q"], required: true },
    motor: { type: Number, required: true },
    year: { type: Number, required: true },
    color: { type: String, required: true },
    distance: { type: Number, required: true },
    gearbox: { type: String, enum: ['Avtomat karobka', 'Mexanik karobka'], required: true },
    price: { type: Number, required: true },
    imagesSide: { type: String, required: true },      // yondan tashqi
    imagesFront: { type: String, required: true },     // tashqi tomon
    imagesInterior: { type: String, required: true },  // ichki salon
    modelImage: { type: String, required: true },      // model turi uchun kichik rasm
    description: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Car', carSchema);
