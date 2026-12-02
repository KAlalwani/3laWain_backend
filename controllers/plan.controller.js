const Plan = require("../models/Plan");
const User = require("../models/User");
const PlanSave = require("../models/PlanSave");
const PlanStars = require("../models/PlanStars");
const calculateAverage = require("../utils/rating");

async function addRatings(plans) {
  const planIds = plans.map((plan) => plan._id);
  const allStars = await PlanStars.find({ plan: { $in: planIds } });

  return plans.map((plan) => {
    const planStars = allStars.filter((star) => star.plan.equals(plan._id));
    return {
      ...plan.toObject(),
      averageStars: calculateAverage(planStars),
      starsCount: planStars.length,
    };
  });
}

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
    const plansWithStars = await addRatings(allPlans);
    res.status(200).json(plansWithStars);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Something went wrong" });
  }
}

async function getMyPlans(req, res) {
  try {
    const filter = { owner: req.user._id };
    if (req.params.eventId) {
      filter.oneEvent = req.params.eventId;
    }

    const myPlans = await Plan.find(filter)
      .populate(planPopulate)
      .populate("owner");
    res.status(200).json(await addRatings(myPlans));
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

    // calculate the average rating of this plan
    const planStars = await PlanStars.find({ plan: onePlan._id });

    res.status(200).json({
      plan: {
        ...onePlan.toObject(),
        averageStars: calculateAverage(planStars),
        starsCount: planStars.length,
      },
    });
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

    // only the owner or an admin can delete the plan
    const currentUser = await User.findById(req.user._id);
    const isAdmin = currentUser?.role === "admin";
    if (!foundPlan.owner.equals(req.user._id) && !isAdmin) {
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

async function getMyStars(req, res) {
  try {
    const stars = await PlanStars.findOne({
      owner: req.user._id,
      plan: req.params.planId,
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

// get all the plans that the logged in user saved
async function getSavedPlans(req, res) {
  try {
    const mySaves = await PlanSave.find({ owner: req.user._id }).populate({
      path: "plan",
      populate: [{ path: "oneEvent" }, { path: "activities" }],
    });
    const savedPlans = mySaves
      .map((save) => save.plan)
      .filter((plan) => plan !== null); // skip plans that were deleted
    res.status(200).json(await addRatings(savedPlans));
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

module.exports = {
  getSavedPlans,
  createPlan,
  getAllPlans,
  getMyPlans,
  getOnePlan,
  updateOnePlan,
  deleteOnePlan,
  createSave,
  deleteSave,
  createStars,
  getMyStars,
  updateStars,
};
