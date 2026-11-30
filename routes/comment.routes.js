const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const commentController = require('../controllers/comment.controller')

router.post('/', verifyToken, commentController.createComment)

router.get('/', commentController.getAllComments)

router.get('/:commentId', commentController.getOneComment)

router.put('/:commentId', verifyToken, commentController.updateOneComment)

router.delete('/:commentId', verifyToken, commentController.deleteOneComment)

module.exports = router;
