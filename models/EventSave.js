const mongoose = require("mongoose");

const eventSaveSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      required: true,
    }
  },
  { timestamps: true },
);

eventSaveSchema.index({ event: 1, owner: 1 }, { unique: true })
eventSaveSchema.index({ owner: 1, createdAt: -1 });

const EventSave = mongoose.model("EventSave", eventSaveSchema);

module.exports = EventSave;
