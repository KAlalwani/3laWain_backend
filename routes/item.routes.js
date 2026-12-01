const router = require("express").Router({ mergeParams: true }); // lets you read req.params.activityId
const verifyToken = require("../middleware/verifyToken");
const itemController = require('../controllers/item.controller');
const adminOnly = require("../middleware/isAdmin");

router.post('/', verifyToken, adminOnly, itemController.createItem)

router.get('/', itemController.getAllItems)

router.get('/:itemId', itemController.getOneItem)

router.put('/:itemId', verifyToken, adminOnly, itemController.updateOneItem)

router.delete('/:itemId', verifyToken, adminOnly, itemController.deleteOneItem)

module.exports = router;
