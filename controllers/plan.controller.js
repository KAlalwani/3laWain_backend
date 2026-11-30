const Plan = require("../models/Plan");
const PlanSave = require("../models/PlanSave")
const PlanStars = require("../models/PlanStars")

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
async function createSave(req, res) {
  try {
    const createdSave = await EventSave.create({
      user: req.user._id,
      plan: req.params.planId
    })
    res.status(201).json(createdSave)
  } catch (err) {
    console.log(err)
  }
}
async function createStars(req, res) {
  try {
    const createdStars = await EventStars.create({
      user: req.user._id,
      plan: req.params.planId,
      stars: req.body.stars
    })
    res.status(201).json(createdStars)
  } catch (err) {
    console.log(err)
  }
}

async function deleteSave(req, res) {
  try {
    const foundSave = await Save.findById(req.params.saveId)

    if (!foundSave) {
      return res.status(404).json({ message: 'Save not Found' })
    }

    if (!foundSave.author.equals(req.user._id)) {
      return res.status(403).json({ message: 'You are not Able to delete this Save' })
    }

    const deletedSave = await Save.findByIdAndDelete(req.params.saveId)

    res.sendStatus(204)
  } catch (err) {
    console.log(err)
  }
}

async function updateStars(req, res) {
  try {
    const foundStars = await EventStars.findById(req.params.starsId)

    if (!foundStars) {
      return res.status(404).json({ message: 'Stars not Found' })
    }

    if (!foundStars.author.equals(req.user._id)) {
      return res.status(403).json({ message: 'You are not Able to change this Stars' })
    }
    const updatedStars = await EventStars.findByIdAndUpdate(req.params.starsId, {
      user: req.user._id,
      plan: req.params.planId,
      stars: req.body.stars
    }, { returnDocument: 'after', runValidators: true })
    res.status(200).json(updatedStars)
  } catch (err) {
    console.log(err)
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
  updateStars
};
