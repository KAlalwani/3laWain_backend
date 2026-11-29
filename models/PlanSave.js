const mongoose = require("mongoose");

const planSaveSchema = new mongoose.Schema(
  {
    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Plan',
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

planSaveSchema.index({ plan: 1, owner: 1 }, { unique: true })
planSaveSchema.index({ owner: 1, createdAt: -1 });


const PlanSave = mongoose.model("PlanSave", planSaveSchema);

module.exports = PlanSave;
