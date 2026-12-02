const Comment = require("../models/Comment");

async function createComment(req, res) {
  try {
    const {
      description,
      stars,
    } = req.body;
    const newComment = await Comment.create({
      description,
      owner: req.user._id,
      stars,
      activity: req.params.activityId, // the activity comes from the URL
    });
    res.status(201).json(newComment);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function getAllComments(req, res) {
  try {
    // get only the comments of this activity
    const allComments = await Comment.find({ activity: req.params.activityId }).populate('owner').populate('activity');
    res.status(200).json(allComments);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function getMyComments(req, res) {
  try {
    const comments = await Comment.find({ owner: req.user._id })
      .populate("activity")
      .sort({ createdAt: -1 });
    res.status(200).json(comments);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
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
    res.status(500).json({ message: err.message });
  }
}

async function updateOneComment(req, res) {
  try {
    const foundComment = await Comment.findById(req.params.commentId);

    if (!foundComment) {
      return res.status(404).json({ message: "Comment not Found" });
    }

    // only the owner can edit the comment
    if (!foundComment.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "You are not Able to edit this Comment" });
    }

    const updatedComment = await Comment.findByIdAndUpdate(
      req.params.commentId,
      {
        description: req.body.description,
        stars: req.body.stars,
      },
      { returnDocument: "after", runValidators: true },
    );
    res.status(200).json(updatedComment);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function deleteOneComment(req, res) {
  try {
    const foundComment = await Comment.findById(req.params.commentId);

    if (!foundComment) {
      return res.status(404).json({ message: "Comment not Found" });
    }

    // only the owner can delete the comment
    if (!foundComment.owner.equals(req.user._id)) {
      return res.status(403).json({ message: "You are not Able to delete this Comment" });
    }

    await Comment.findByIdAndDelete(req.params.commentId);

    res.sendStatus(204);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

module.exports = {
  createComment,
  getAllComments,
  getMyComments,
  getOneComment,
  updateOneComment,
  deleteOneComment,
};
