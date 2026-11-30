const Activity = require("../models/Activity");

async function createActivity(req, res) {
  try {
    const {
      name,
      menu,
      startTime,
      endTime,
      startDate,
      endDate,
      location,
      category,
      photo,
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
      photo,
    });
    res.status(201).json(newActivity);
  } catch (err) {
    console.log(err);
  }
}

async function getAllActivities(req, res) {
  try {
    const allActivities = await Activity.find().populate('menu');
    res.status(200).json(allActivities);
  } catch (err) {
    console.log(err);
  }
}

async function getOneActivity(req, res) {
  try {
    const oneActivity = await Activity.findById(req.params.activityId).populate('menu');
    if (!oneActivity) {
      return res.status(404).json({ message: "Activity not Found" });
    }

    res.status(200).json({ Activity: oneActivity });
  } catch (err) {
    console.log(err);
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
        photo: req.body.photo,
      },
      { returnDocument: "after", runValidators: true },
    );
    res.status(200).json(updatedActivity);
  } catch (err) {
    console.log(err);
  }
}


async function deleteOneActivity(req, res) {
  try {
    const foundActivity = await Activity.findById(req.params.activityId);

    if (!foundActivity) {
      return res.status(404).json({ message: "Activity not Found" });
    }

    const deletedActivity = await Activity.findByIdAndDelete(req.params.activityId);

    res.sendStatus(204);
  } catch (err) {
    console.log(err);
  }
}

module.exports = {
  createActivity,
  getAllActivities,
  getOneActivity,
  updateOneActivity,
  deleteOneActivity,
};