const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const eventController = require("../controllers/event.controller");
const plansRoutes = require("../routes/plan.routes");
const activityRoutes = require("../routes/activity.routes");
const locationsRoutes = require("../routes/location.routes");
const adminOnly = require("../middleware/isAdmin");
const usersOnly = require("../middleware/isNotAdmin");
const uploadPhotos = require("../middleware/uploadPhotos");
const planController = require("../controllers/plan.controller");
const commentController = require("../controllers/comment.controller");

router.get("/saved", verifyToken, eventController.getSavedEvents);
router.get("/saved-plans", verifyToken, planController.getSavedPlans);
router.get("/my-plans", verifyToken, planController.getMyPlans);
router.get("/my-comments", verifyToken, commentController.getMyComments);
router.get("/:eventId/stars/mine", verifyToken, eventController.getMyStars);

router.use("/:eventId/locations", locationsRoutes);
router.use("/:eventId/plans", plansRoutes);
router.use("/:eventId/activities", activityRoutes);

router.post(
  "/",
  verifyToken,
  adminOnly,
  uploadPhotos,
  eventController.createEvent,
);

router.get("/", eventController.getAllEvents);

router.get("/:eventId", eventController.getOneEvent);

router.put(
  "/:eventId",
  verifyToken,
  adminOnly,
  uploadPhotos,
  eventController.updateOneEvent,
);

router.delete(
  "/:eventId",
  verifyToken,
  adminOnly,
  eventController.deleteOneEvent,
);

router.post("/:eventId/save", verifyToken, usersOnly, eventController.createSave);

router.post("/:eventId/stars", verifyToken, usersOnly, eventController.createStars);

router.delete("/:eventId/save", verifyToken, eventController.deleteSave);

router.put("/:eventId/stars", verifyToken, usersOnly, eventController.updateStars);

module.exports = router;
