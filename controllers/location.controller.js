const Location = require("../models/Location");

async function createLocation(req, res) {
  try {
    const {
      gps,
      instructions,
    } = req.body;
    const newLocation = await Location.create({
      gps,
      instructions,
    });
    res.status(201).json(newLocation);
  } catch (err) {
    console.log(err);
  }
}

async function getAllLocations(req, res) {
  try {
    const allLocations = await Location.find();
    res.status(200).json(allLocations);
  } catch (err) {
    console.log(err);
  }
}

async function getOneLocation(req, res) {
  try {
    const oneLocation = await Location.findById(req.params.locationId);
    if (!oneLocation) {
      return res.status(404).json({ message: "Location not Found" });
    }

    res.status(200).json({ location: oneLocation });
  } catch (err) {
    console.log(err);
  }
}

async function updateOneLocation(req, res) {
  try {
    const foundLocation = await Location.findById(req.params.locationId);

    if (!foundLocation) {
      return res.status(404).json({ message: "Location not Found" });
    }
    const updatedLocation = await Location.findByIdAndUpdate(
      req.params.locationId,
      {
        gps: req.body.gps,
        instructions: req.body.instructions,
      },
  { returnDocument: "after", runValidators: true },
    );
  res.status(200).json(updatedLocation);
} catch (err) {
  console.log(err);
}
}

async function deleteOneLocation(req, res) {
  try {
    const foundLocation = await Location.findById(req.params.locationId);

    if (!foundLocation) {
      return res.status(404).json({ message: "Location not Found" });
    }

    const deletedLocation = await Location.findByIdAndDelete(req.params.locationId);

    res.sendStatus(204);
  } catch (err) {
    console.log(err);
  }
}

module.exports = {
  createLocation,
  getAllLocations,
  getOneLocation,
  updateOneLocation,
  deleteOneLocation,
};
