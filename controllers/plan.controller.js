const Plan = require("../models/Plan");
const PlanSave = require("../models/PlanSave");
const PlanStars = require("../models/PlanStars");

const planPopulate = [
  {
    path: "oneEvent",
    populate: [{ path: "locations" }, { path: "activities" }],
  },
  { path: "activities" },
];

async function createPlan(req, res) {
  try {
    const { activities, descriptions } = req.body;
    const newPlan = await Plan.create({
      oneEvent: req.params.eventId,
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
    const allPlans = await Plan.find({ oneEvent: req.params.eventId }).populate(
      planPopulate,
    );
    res.status(200).json(allPlans);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Something went wrong" });
  }
}

async function getMyPlans(req, res) {
  try {
    const myPlans = await Plan.find({
      owner: req.user._id,
      oneEvent: req.params.eventId,
    })
      .populate("oneEvent")
      .populate("owner")
      .populate("activities");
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

    // only the owner can edit the plan
    if (!foundPlan.owner.equals(req.user._id)) {
      return res
        .status(403)
        .json({ message: "You are not Able to edit this Plan" });
    }

    const updatedPlan = await Plan.findByIdAndUpdate(
      req.params.planId,
      {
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

    // only the owner can delete the plan
    if (!foundPlan.owner.equals(req.user._id)) {
      return res
        .status(403)
        .json({ message: "You are not Able to delete this Plan" });
    }

    await Plan.findByIdAndDelete(req.params.planId);

    res.sendStatus(204);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Something went wrong" });
  }
}
async function createSave(req, res) {
  try {
    // check if the user already saved this plan
    const foundSave = await PlanSave.findOne({
      owner: req.user._id,
      plan: req.params.planId,
    });
    if (foundSave) {
      return res
        .status(409)
        .json({ message: "You have already saved this plan" });
    }

    const createdSave = await PlanSave.create({
      owner: req.user._id,
      plan: req.params.planId,
    });
    res.status(201).json(createdSave);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}
async function createStars(req, res) {
  try {
    // check if the user already rated this plan
    const foundStars = await PlanStars.findOne({
      owner: req.user._id,
      plan: req.params.planId,
    });
    if (foundStars) {
      return res
        .status(409)
        .json({ message: "You have already rated this plan" });
    }

    const createdStars = await PlanStars.create({
      owner: req.user._id,
      plan: req.params.planId,
      stars: req.body.stars,
    });
    res.status(201).json(createdStars);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function deleteSave(req, res) {
  try {
    const foundSave = await PlanSave.findOne({
      plan: req.params.planId,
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

    await PlanSave.findByIdAndDelete(foundSave._id);

    res.sendStatus(204);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
}
async function updateStars(req, res) {
  try {
    const foundStars = await PlanStars.findOne({
      plan: req.params.planId,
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
    const updatedStars = await PlanStars.findByIdAndUpdate(
      foundStars._id,
      {
        owner: req.user._id,
        plan: req.params.planId,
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

module.exports = {
  createPlan,
  getAllPlans,
  getMyPlans,
  getOnePlan,
  updateOnePlan,
  deleteOnePlan,
  createSave,
  deleteSave,
  createStars,
  updateStars,
};
