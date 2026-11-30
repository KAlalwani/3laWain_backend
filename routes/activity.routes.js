const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const activityController = require('../controllers/activity.controller')

router.post('/', verifyToken, activityController.createActivity)

router.get('/', activityController.getAllActivities)

router.get('/:activityId', activityController.getOneActivity)

router.put('/:activityId', verifyToken, activityController.updateOneActivity)

router.delete('/:activityId', verifyToken, activityController.deleteOneActivity)

module.exports = router;