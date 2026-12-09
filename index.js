const express = require("express");
const cors = require("cors");
const multer = require("multer");
const Joi = require("joi");
const app = express();
app.use(express.static("public"));
app.use(express.json());
app.use(cors());
require("dotenv").config();
const mongoose = require("mongoose");
const Car = require("./models/Car");

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.log(err));

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, "./public/images/");
    },
    filename: (req, file, cb) => {
      cb(null, file.originalname);
    },
  });
  
const upload = multer({ storage: storage });

let cars = [
  {
    _id: 1,
    brand: "Ford",
    model: "Mustang",
    year: 2025,
    price: "$32,000",
    type: "Sports Car",
    main_image: "images/mustang.jpg",
  },
  {
    _id: 2,
    brand: "Ford",
    model: "F-150",
    year: 2025,
    price: "$38,000",
    type: "Pickup Truck",
    main_image: "images/f150.jpg",
  },
  {
    _id: 3,
    brand: "Chevrolet",
    model: "Corvette",
    year: 2025,
    price: "$68,000",
    type: "Sports Car",
    main_image: "images/corvette.jpeg",
  },
  {
    _id: 4,
    brand: "Chevrolet",
    model: "Camaro",
    year: 2025,
    price: "$32,000",
    type: "Sports Car",
    main_image: "images/camaro.jpg",
  },
  {
    _id: 5,
    brand: "Dodge",
    model: "Charger",
    year: 2025,
    price: "$60,000",
    type: "Muscle Car",
    main_image: "images/charger.jpg",
  },
  {
    _id: 6,
    brand: "Dodge",
    model: "Durango",
    year: 2025,
    price: "$42,000",
    type: "SUV",
    main_image: "images/durango.jpg",
  },
  {
    _id: 7,
    brand: "Mercedes-Benz",
    model: "C-Class",
    year: 2025,
    price: "$48,000",
    type: "Sedan",
    main_image: "images/cclass.jpg",
  },
  {
    _id: 8,
    brand: "Mercedes-Benz",
    model: "G-Class",
    year: 2025,
    price: "$149,000",
    type: "SUV",
    main_image: "images/gclass.jpg",
  },
];


app.get("/api/cars", async (req, res) => {
    const cars = await Car.find();
    res.send(cars);
});

const validateCar = (car) => {
  const schema = Joi.object(
    {
      brand: Joi.string().required(),
      model: Joi.string().required(),
      year: Joi.number().integer().required(),
      price: Joi.string().required(),
      type: Joi.string().required(),
    }
  );
  return schema.validate(car);
};

app.get("/api/cars/:id", async (req, res) => {
  const car = await Car.findById(req.params.id);

  if (!car) {
    return res.status(404).send("Car not found");
  }

  res.send(car);
});

app.post("/api/cars", upload.single("img"), async (req, res) => {
  const result = validateCar(req.body);

  if (result.error) {
    res.status(400).send(result.error.details[0].message);
    return;
  }

  if (!req.file) {
    res.status(400).send("Car image is required");
    return;
  }

  const car = new Car({
    brand: result.value.brand,
    model: result.value.model,
    year: result.value.year,
    price: result.value.price,
    type: result.value.type,
    main_image: "images/" + req.file.filename,
  });

  try {
    const newCar = await car.save();
    res.status(200).send(newCar);
  } catch (error) {
    res.status(500).send("Error adding car");
  }
});

app.put("/api/cars/:id", upload.single("img"), async (req, res) => {
  const result = validateCar(req.body);

  if (result.error) {
    res.status(400).send(result.error.details[0].message);
    return;
  }

  const fieldsToUpdate = {
    brand: result.value.brand,
    model: result.value.model,
    year: result.value.year,
    price: result.value.price,
    type: result.value.type,
  };

  if (req.file) {
    fieldsToUpdate.main_image = "images/" + req.file.filename;
  }

  try {
    const car = await Car.findByIdAndUpdate(req.params.id, fieldsToUpdate, {
      new: true,
      runValidators: true,
    });

    if (!car) {
      return res.status(404).send("Car not found");
    }

    res.status(200).send(car);
    } catch (error) {
      res.status(400).send("Error updating car");
  }
});

app.delete("/api/cars/:id", async (req, res) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);

    if (!car) {
      res.status(404).send("Car not found");
      return;
    }

    res.status(200).send(car);
  } catch (error) {
    res.status(400).send("Error deleting car");
  }
});

app.listen(3001, () => {
  console.log("Server is running on port 3001");
});