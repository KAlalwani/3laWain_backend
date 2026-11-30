const router = require("express").Router({ mergeParams: true }); // lets you read req.params.activityId
const verifyToken = require("../middleware/verifyToken");
const locationController = require('../controllers/location.controller')

router.post('/', verifyToken, locationController.createLocation)

router.get('/', locationController.getAllLocations)

router.get('/:locationId', locationController.getOneLocation)

router.put('/:locationId', verifyToken, locationController.updateOneLocation)

router.delete('/:locationId', verifyToken, locationController.deleteOneLocation)

module.exports = router;
