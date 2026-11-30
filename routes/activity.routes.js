const router = require("express").Router({ mergeParams: true }); // lets you read req.params.activityId
const verifyToken = require("../middleware/verifyToken");
const activityController = require("../controllers/activity.controller")
const commentRoutes = require("../routes/comment.routes")

router.use(":activityId/comments",commentRoutes)


router.post('/', verifyToken, activityController.createActivity)

router.get('/', activityController.getAllActivities)

router.get('/:activityId', activityController.getOneActivity)

router.put('/:activityId', verifyToken, activityController.updateOneActivity)

router.delete('/:activityId', verifyToken, activityController.deleteOneActivity)

module.exports = router;