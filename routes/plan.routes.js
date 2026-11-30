const router = require("express").Router({ mergeParams: true }); // lets you read req.params.activityId
const verifyToken = require("../middleware/verifyToken");
const planController = require("../controllers/plan.controller");

router.post("/", verifyToken, planController.createPlan);

router.get("/", planController.getAllPlans);

router.get("/mine", verifyToken, planController.getMyPlans);

router.get("/:planId", planController.getOnePlan);

router.put("/:planId", verifyToken, planController.updateOnePlan);

router.delete("/:planId", verifyToken, planController.deleteOnePlan);

module.exports = router;
