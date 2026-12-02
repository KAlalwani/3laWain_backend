const router = require("express").Router({ mergeParams: true }); // lets you read req.params.activityId
const verifyToken = require("../middleware/verifyToken");
const activityController = require("../controllers/activity.controller")
const commentRoutes = require("../routes/comment.routes")
const itemRoutes = require("../routes/item.routes");
const adminOnly = require("../middleware/isAdmin");
const uploadPhotos = require("../middleware/uploadPhotos");

router.use("/:activityId/comments",commentRoutes)
router.use("/:activityId/items",itemRoutes)


router.post(
  "/",
  verifyToken,
  adminOnly,
  uploadPhotos,
  activityController.createActivity,
);

router.get('/', activityController.getAllActivities)

router.get('/:activityId', activityController.getOneActivity)

router.put(
  "/:activityId",
  verifyToken,
  adminOnly,
  uploadPhotos,
  activityController.updateOneActivity,
);

router.delete('/:activityId', verifyToken, adminOnly, activityController.deleteOneActivity)

module.exports = router;