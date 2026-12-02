const Location = require("../models/Location");
const Event = require("../models/Event");

async function createLocation(req, res) {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not Found" });
    }

    const {
      name,
      gps,
      instructions,
    } = req.body;
    const newLocation = await Location.create({
      name,
      gps,
      instructions,
    });

    // add the new location to the event
    await Event.findByIdAndUpdate(req.params.eventId, {
      $push: { locations: newLocation._id },
    });

    res.status(201).json(newLocation);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function getAvailableLocations(req, res) {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not Found" });
    }

    const locations = await Location.find({
      _id: { $nin: event.locations },
    });
    res.status(200).json(locations);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function addExistingLocation(req, res) {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not Found" });
    }

    const location = await Location.findById(req.params.locationId);
    if (!location) {
      return res.status(404).json({ message: "Location not Found" });
    }

    await Event.findByIdAndUpdate(req.params.eventId, {
      $addToSet: { locations: location._id },
    });

    res.status(200).json(location);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function getAllLocations(req, res) {
  try {
    // get only the locations of this event
    const event = await Event.findById(req.params.eventId).populate("locations");
    if (!event) {
      return res.status(404).json({ message: "Event not Found" });
    }
    res.status(200).json(event.locations);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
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
    res.status(500).json({ message: err.message });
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
        name: req.body.name,
        gps: req.body.gps,
        instructions: req.body.instructions,
      },
  { returnDocument: "after", runValidators: true },
    );
  res.status(200).json(updatedLocation);
} catch (err) {
  console.log(err);
  res.status(500).json({ message: err.message });
}
}

async function deleteOneLocation(req, res) {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not Found" });
    }

    const location = await Location.findById(req.params.locationId);
    if (!location) {
      return res.status(404).json({ message: "Location not Found" });
    }

    await Event.findByIdAndUpdate(req.params.eventId, {
      $pull: { locations: location._id },
    });

    res.sendStatus(204);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

module.exports = {
  createLocation,
  getAvailableLocations,
  addExistingLocation,
  getAllLocations,
  getOneLocation,
  updateOneLocation,
  deleteOneLocation,
};
