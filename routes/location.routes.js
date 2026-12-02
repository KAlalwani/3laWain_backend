const router = require("express").Router({ mergeParams: true }); // lets you read req.params.activityId
const verifyToken = require("../middleware/verifyToken");
const locationController = require('../controllers/location.controller');
const adminOnly = require("../middleware/isAdmin");

router.get('/available', locationController.getAvailableLocations)
router.post('/attach/:locationId', verifyToken, adminOnly, locationController.addExistingLocation)

router.post('/', verifyToken, adminOnly, locationController.createLocation)

router.get('/', locationController.getAllLocations)

router.get('/:locationId', locationController.getOneLocation)

router.put('/:locationId', verifyToken, adminOnly, locationController.updateOneLocation)

router.delete('/:locationId', verifyToken, adminOnly, locationController.deleteOneLocation)

module.exports = router;
