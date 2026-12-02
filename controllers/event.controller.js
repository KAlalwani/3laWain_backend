const Event = require("../models/Event");
const EventStars = require("../models/EventStars");
const EventSave = require("../models/EventSave");
const calculateAverage = require("../utils/rating");
const { removeUploadedPhotos } = require("../middleware/uploadPhotos");

async function createEvent(req, res) {
  try {
    const {
      title,
      description,
      locations,
      startDate,
      endDate,
      startTime,
      endTime,
      price,
      activities,
      accommodations,
    } = req.body;
    const newEvent = await Event.create({
      title,
      description,
      locations,
      startDate,
      endDate,
      startTime,
      endTime,
      price,
      activities,
      accommodations,
      photo: [
        ...(req.body.photo || []),
        ...(req.files || []).map((file) => `/uploads/${file.filename}`),
      ],
    });
    res.status(201).json(newEvent);
  } catch (err) {
    await removeUploadedPhotos(req.files);
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function getAllEvents(req, res) {
  try {
    const allEvents = await Event.find()
      .populate("locations")
      .populate("activities");

    // get all ratings once, then calculate the average for each event
    const allStars = await EventStars.find();
    const eventsWithStars = allEvents.map((event) => {
      const eventStars = allStars.filter((s) => s.event.equals(event._id));
      return {
        ...event.toObject(),
        averageStars: calculateAverage(eventStars),
        starsCount: eventStars.length,
      };
    });

    res.status(200).json(eventsWithStars);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function getOneEvent(req, res) {
  try {
    const oneEvent = await Event.findById(req.params.eventId)
      .populate("locations")
      .populate({
        path: "activities",
        populate: { path: "menu" },
      });
    if (!oneEvent) {
      return res.status(404).json({ message: "Event not Found" });
    }

    // calculate the average rating of this event
    const eventStars = await EventStars.find({ event: oneEvent._id });

    res.status(200).json({
      event: {
        ...oneEvent.toObject(),
        averageStars: calculateAverage(eventStars),
        starsCount: eventStars.length,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function updateOneEvent(req, res) {
  try {
    const foundEvent = await Event.findById(req.params.eventId);

    if (!foundEvent) {
      return res.status(404).json({ message: "Event not Found" });
    }
    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.eventId,
      {
        title: req.body.title,
        description: req.body.description,
        locations: req.body.locations,
        startDate: req.body.startDate,
        endDate: req.body.endDate,
        startTime: req.body.startTime,
        endTime: req.body.endTime,
        price: req.body.price,
        activities: req.body.activities,
        accommodations: req.body.accommodations,
        photo: [
          ...(req.body.photo || []),
          ...(req.files || []).map((file) => `/uploads/${file.filename}`),
        ],
      },
      { returnDocument: "after", runValidators: true },
    );
    res.status(200).json(updatedEvent);
  } catch (err) {
    await removeUploadedPhotos(req.files);
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function deleteOneEvent(req, res) {
  try {
    const foundEvent = await Event.findById(req.params.eventId);

    if (!foundEvent) {
      return res.status(404).json({ message: "Event not Found" });
    }

    await Event.findByIdAndDelete(req.params.eventId);

    res.sendStatus(204);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}
async function createSave(req, res) {
  try {
    const foundSave = await EventSave.findOne({
      owner: req.user._id,
      event: req.params.eventId,
    });
    if (foundSave) {
      return res
        .status(409)
        .json({ message: "You have already saved this event" });
    }

    const createdSave = await EventSave.create({
      owner: req.user._id,
      event: req.params.eventId,
    });
    res.status(201).json(createdSave);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}
async function createStars(req, res) {
  try {
    const foundStars = await EventStars.findOne({
      owner: req.user._id,
      event: req.params.eventId,
    });
    if (foundStars) {
      return res
        .status(409)
        .json({ message: "You have already rated this event" });
    }

    const createdStars = await EventStars.create({
      owner: req.user._id,
      event: req.params.eventId,
      stars: req.body.stars,
    });
    res.status(201).json(createdStars);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function getMyStars(req, res) {
  try {
    const stars = await EventStars.findOne({
      owner: req.user._id,
      event: req.params.eventId,
    });
    res.status(200).json({
      stars: stars?.stars ?? 0,
      hasRated: Boolean(stars),
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function deleteSave(req, res) {
  try {
    const foundSave = await EventSave.findOne({
      event: req.params.eventId,
      owner: req.user._id,
    });

    if (!foundSave) {
      return res.status(404).json({ message: "Save not Found" });
    }

    if (!foundSave.owner.equals(req.user._id)) {
      return res
        .status(403)
        .json({ message: "You are not Able to delete this Save" });
    }

    await EventSave.findByIdAndDelete(foundSave._id);

    res.sendStatus(204);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
}

async function updateStars(req, res) {
  try {
    const foundStars = await EventStars.findOne({
      event: req.params.eventId,
      owner: req.user._id,
    });
    if (!foundStars) {
      return res.status(404).json({ message: "Stars not Found" });
    }

    if (!foundStars.owner.equals(req.user._id)) {
      return res
        .status(403)
        .json({ message: "You are not Able to change this Stars" });
    }
    const updatedStars = await EventStars.findByIdAndUpdate(
      foundStars._id,
      {
        owner: req.user._id,
        event: req.params.eventId,
        stars: req.body.stars,
      },
      { returnDocument: "after", runValidators: true },
    );
    res.status(200).json(updatedStars);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

// get all the events that the logged in user saved
async function getSavedEvents(req, res) {
  try {
    const mySaves = await EventSave.find({ owner: req.user._id }).populate(
      "event",
    );
    const savedEvents = mySaves
      .map((save) => save.event)
      .filter((event) => event !== null); // skip events that were deleted
    const eventIds = savedEvents.map((event) => event._id);
    const allStars = await EventStars.find({ event: { $in: eventIds } });
    const savedEventsWithStars = savedEvents.map((event) => {
      const eventStars = allStars.filter((star) => star.event.equals(event._id));
      return {
        ...event.toObject(),
        averageStars: calculateAverage(eventStars),
        starsCount: eventStars.length,
      };
    });

    res.status(200).json(savedEventsWithStars);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

module.exports = {
  getSavedEvents,
  createEvent,
  getAllEvents,
  getOneEvent,
  updateOneEvent,
  deleteOneEvent,
  createSave,
  deleteSave,
  createStars,
  getMyStars,
  updateStars,
};
