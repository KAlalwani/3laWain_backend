const mongoose = require("mongoose");

const locationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    gps: {
      type: String,
      required: true,
    },
    instructions: {
      type: [String],
    }
  },
  { timestamps: true },
);

const Location = mongoose.model("Location", locationSchema);

module.exports = Location;
