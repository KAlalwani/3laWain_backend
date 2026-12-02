const router = require("express").Router({ mergeParams: true }); // lets you read req.params.activityId
const verifyToken = require("../middleware/verifyToken");
const usersOnly = require("../middleware/isNotAdmin");
const commentController = require('../controllers/comment.controller')

router.post('/', verifyToken, usersOnly, commentController.createComment)

router.get('/', commentController.getAllComments)

router.get('/:commentId', commentController.getOneComment)

router.put('/:commentId', verifyToken, usersOnly, commentController.updateOneComment)

router.delete('/:commentId', verifyToken, commentController.deleteOneComment)

module.exports = router;
