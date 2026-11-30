const Plan = require("../models/Plan");

const planPopulate = [
  { path: "oneEvent", populate: [{ path: "locations" }, { path: "activities" }] },
  { path: "activities" },
];

async function createPlan(req, res) {
  try {
    const { oneEvent, activities, descriptions } = req.body;
    const newPlan = await Plan.create({
      oneEvent,
      activities,
      descriptions,
      owner: req.user._id,
    });
    res.status(201).json(newPlan);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Something went wrong" });
  }
}

async function getAllPlans(req, res) {
  try {
    const allPlans = await Plan.find().populate(planPopulate);
    res.status(200).json(allPlans);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Something went wrong" });
  }
}

async function getMyPlans(req, res) {
  try {
    const myPlans = await Plan.find({ owner: req.user._id }).populate(
      planPopulate,
    );
    res.status(200).json(myPlans);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Something went wrong" });
  }
}

async function getOnePlan(req, res) {
  try {
    const onePlan = await Plan.findById(req.params.planId).populate(
      planPopulate,
    );
    if (!onePlan) {
      return res.status(404).json({ message: "Plan not Found" });
    }

    res.status(200).json({ plan: onePlan });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Something went wrong" });
  }
}

async function updateOnePlan(req, res) {
  try {
    const foundPlan = await Plan.findById(req.params.planId);

    if (!foundPlan) {
      return res.status(404).json({ message: "Plan not Found" });
    }
    const updatedPlan = await Plan.findByIdAndUpdate(
      req.params.planId,
      {
        oneEvent: req.body.oneEvent,
        activities: req.body.activities,
        descriptions: req.body.descriptions,
      },
      { returnDocument: "after", runValidators: true },
    ).populate(planPopulate);
    res.status(200).json(updatedPlan);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Something went wrong" });
  }
}

async function deleteOnePlan(req, res) {
  try {
    const foundPlan = await Plan.findById(req.params.planId);

    if (!foundPlan) {
      return res.status(404).json({ message: "Plan not Found" });
    }

    await Plan.findByIdAndDelete(req.params.planId);

    res.sendStatus(204);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Something went wrong" });
  }
}

module.exports = {
  createPlan,
  getAllPlans,
  getMyPlans,
  getOnePlan,
  updateOnePlan,
  deleteOnePlan,
};
