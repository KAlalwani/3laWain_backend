const Activity = require("../models/Activity");
const Event = require("../models/Event");
const { removeUploadedPhotos } = require("../middleware/uploadPhotos");

async function createActivity(req, res) {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not Found" });
    }

    const {
      name,
      menu,
      startTime,
      endTime,
      startDate,
      endDate,
      location,
      category,
    } = req.body;
    const newActivity = await Activity.create({
      name,
      menu,
      startTime,
      endTime,
      startDate,
      endDate,
      location,
      category,
      photo: [
        ...(req.body.photo || []),
        ...(req.files || []).map((file) => `/uploads/${file.filename}`),
      ],
    });

    // add the new activity to the event
    await Event.findByIdAndUpdate(req.params.eventId, {
      $push: { activities: newActivity._id },
    });

    return res.status(201).json(newActivity);
  } catch (err) {
    await removeUploadedPhotos(req.files);
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function getAllActivities(req, res) {
  try {
    // get only the activities of this event
    const event = await Event.findById(req.params.eventId).populate({
      path: "activities",
      populate: { path: "menu" },
    });
    if (!event) {
      return res.status(404).json({ message: "Event not Found" });
    }
    return res.status(200).json(event.activities);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function getOneActivity(req, res) {
  try {
    const oneActivity = await Activity.findById(req.params.activityId).populate(
      "menu",
    );
    if (!oneActivity) {
      return res.status(404).json({ message: "Activity not Found" });
    }

    return res.status(200).json({ Activity: oneActivity });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}


async function updateOneActivity(req, res) {
  try {
    const foundActivity = await Activity.findById(req.params.activityId);

    if (!foundActivity) {
      return res.status(404).json({ message: "Activity not Found" });
    }
    const updatedActivity = await Activity.findByIdAndUpdate(
      req.params.activityId,
      {
        name: req.body.name,
        menu: req.body.menu,
        startTime: req.body.startTime,
        endTime: req.body.endTime,
        startDate: req.body.startDate,
        endDate: req.body.endDate,
        location: req.body.location,
        category: req.body.category,
        photo: [
          ...(req.body.photo || []),
          ...(req.files || []).map((file) => `/uploads/${file.filename}`),
        ],
      },
      { returnDocument: "after", runValidators: true },
    );
    return res.status(200).json(updatedActivity);
  } catch (err) {
    await removeUploadedPhotos(req.files);
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}


async function deleteOneActivity(req, res) {
  try {
    const foundActivity = await Activity.findById(req.params.activityId);

    if (!foundActivity) {
      return res.status(404).json({ message: "Activity not Found" });
    }

    await Activity.findByIdAndDelete(req.params.activityId);

    // remove the activity from any event that has it
    await Event.updateMany(
      { activities: req.params.activityId },
      { $pull: { activities: req.params.activityId } },
    );

    return res.sendStatus(204);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

module.exports = {
  createActivity,
  getAllActivities,
  getOneActivity,
  updateOneActivity,
  deleteOneActivity,
};