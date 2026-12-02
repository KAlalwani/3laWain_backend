const Comment = require("../models/Comment");
const User = require("../models/User");
const Event = require("../models/Event");

async function createComment(req, res) {
  try {
    const { description, stars } = req.body;
    const newComment = await Comment.create({
      description,
      owner: req.user._id,
      stars,
      activity: req.params.activityId,
    });
    return res.status(201).json(newComment);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function getAllComments(req, res) {
  try {
    const allComments = await Comment.find({
      activity: req.params.activityId,
    })
      .populate("owner")
      .populate("activity");
    return res.status(200).json(allComments);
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
    const activityIds = comments
      .filter((comment) => comment.activity)
      .map((comment) => comment.activity._id);
    const events = activityIds.length
      ? await Event.find({ activities: { $in: activityIds } })
          .select("_id title activities")
          .lean()
      : [];
    const eventByActivityId = new Map();

    for (const event of events) {
      for (const activityId of event.activities) {
        const key = String(activityId);
        if (!eventByActivityId.has(key)) {
          eventByActivityId.set(key, {
            _id: event._id,
            title: event.title,
          });
        }
      }
    }

    const commentsWithEvents = comments.map((comment) => {
      const commentData = comment.toObject();
      const activityId = commentData.activity?._id;

      return {
        ...commentData,
        event: activityId
          ? eventByActivityId.get(String(activityId)) || null
          : null,
      };
    });

    return res.status(200).json(commentsWithEvents);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

async function getOneComment(req, res) {
  try {
    const oneComment = await Comment.findById(req.params.commentId)
      .populate("owner")
      .populate("activity");
    if (!oneComment) {
      return res.status(404).json({ message: "Comment not Found" });
    }

    return res.status(200).json({ comment: oneComment });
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
      return res
        .status(403)
        .json({ message: "You are not Able to edit this Comment" });
    }

    const updatedComment = await Comment.findByIdAndUpdate(
      req.params.commentId,
      {
        description: req.body.description,
        stars: req.body.stars,
      },
      { returnDocument: "after", runValidators: true },
    );
    return res.status(200).json(updatedComment);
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

    // only the owner or an admin can delete the comment
    const currentUser = await User.findById(req.user._id);
    const isAdmin = currentUser?.role === "admin";
    if (!foundComment.owner.equals(req.user._id) && !isAdmin) {
      return res
        .status(403)
        .json({ message: "You are not Able to delete this Comment" });
    }

    await Comment.findByIdAndDelete(req.params.commentId);

    return res.sendStatus(204);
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
