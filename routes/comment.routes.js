const router = require("express").Router({ mergeParams: true }); // lets you read req.params.activityId
const verifyToken = require("../middleware/verifyToken");
const commentController = require('../controllers/comment.controller')

router.post('/', verifyToken, commentController.createComment)

router.get('/', commentController.getAllComments)

router.get('/:commentId', commentController.getOneComment)

router.put('/:commentId', verifyToken, commentController.updateOneComment)

router.delete('/:commentId', verifyToken, commentController.deleteOneComment)

module.exports = router;
