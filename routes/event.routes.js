const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const eventController = require('../controllers/event.controller')

router.post('/', verifyToken, eventController.createEvent)

router.get('/', eventController.getAllEvents)

router.get('/:eventId', eventController.getOneEvent)

router.put('/:eventId', verifyToken, eventController.updateOneEvent)

router.delete('/:eventId', verifyToken, eventController.deleteOneEvent)

module.exports = router;
