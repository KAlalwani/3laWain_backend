const Comment = require("../models/Comment");

async function createComment(req, res) {
  try {
    const {
      description,
      stars,
      activity
    } = req.body;
    const newComment = await Comment.create({
      description,
      owner: req.user._id,
      stars,
      activity
    });
    res.status(201).json(newComment);
  } catch (err) {
    console.log(err);
  }
}

async function getAllComments(req, res) {
  try {
    const allComments = await Comment.find().populate('owner').populate('activity');
    res.status(200).json(allComments);
  } catch (err) {
    console.log(err);
  }
}

async function getOneComment(req, res) {
  try {
    const oneComment = await Comment.findById(req.params.commentId).populate('owner').populate('activity');
    if (!oneComment) {
      return res.status(404).json({ message: "Comment not Found" });
    }

    res.status(200).json({ comment: oneComment });
  } catch (err) {
    console.log(err);
  }
}

async function updateOneComment(req, res) {
  try {
    const foundComment = await Comment.findById(req.params.commentId);

    if (!foundComment) {
      return res.status(404).json({ message: "Comment not Found" });
    }
    const updatedComment = await Comment.findByIdAndUpdate(
      req.params.commentId,
      {
        description: req.body.description,
        owner: req.user._id,
        stars: req.body.stars,
        activity: req.body.name,
      },
  { returnDocument: "after", runValidators: true },
    );
  res.status(200).json(updatedComment);
} catch (err) {
  console.log(err);
}
}

async function deleteOneComment(req, res) {
  try {
    const foundComment = await Comment.findById(req.params.commentId);

    if (!foundComment) {
      return res.status(404).json({ message: "Comment not Found" });
    }

    const deletedComment = await Comment.findByIdAndDelete(req.params.commentId);

    res.sendStatus(204);
  } catch (err) {
    console.log(err);
  }
}

module.exports = {
  createComment,
  getAllComments,
  getOneComment,
  updateOneComment,
  deleteOneComment,
};
