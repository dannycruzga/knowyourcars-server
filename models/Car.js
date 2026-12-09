const mongoose = require("mongoose");

const carSchema = new mongoose.Schema({
    brand: { type: String, required: true },
    model: { type: String, required: true },
    year: { type: Number, required: true },
    price: { type: String, required: true },
    type: { type: String, required: true },
    main_image: { type: String, required: true }
});

module.exports = mongoose.model("Car", carSchema);