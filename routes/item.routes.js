const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const itemController = require('../controllers/item.controller')

router.post('/', verifyToken, itemController.createItem)

router.get('/', itemController.getAllItems)

router.get('/:itemId', itemController.getOneItem)

router.put('/:itemId', verifyToken, itemController.updateOneItem)

router.delete('/:itemId', verifyToken, itemController.deleteOneItem)

module.exports = router;
