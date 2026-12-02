const router = require("express").Router({ mergeParams: true }); // lets you read req.params.activityId
const verifyToken = require("../middleware/verifyToken");
const usersOnly = require("../middleware/isNotAdmin");
const planController = require("../controllers/plan.controller");

router.post("/", verifyToken, usersOnly, planController.createPlan);

router.get("/", planController.getAllPlans);

router.get("/mine", verifyToken, planController.getMyPlans);

router.get("/:planId/stars/mine", verifyToken, planController.getMyStars);

router.get("/:planId", planController.getOnePlan);

router.put("/:planId", verifyToken, usersOnly, planController.updateOnePlan);

router.delete("/:planId", verifyToken, planController.deleteOnePlan);

router.post('/:planId/save', verifyToken, usersOnly, planController.createSave)

router.post('/:planId/stars', verifyToken, usersOnly, planController.createStars)

router.delete('/:planId/save', verifyToken, planController.deleteSave)

router.put('/:planId/stars', verifyToken, usersOnly, planController.updateStars)



module.exports = router;
