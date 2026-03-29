const mongoose = require("mongoose");
const { TASK_STATUS, TASK_PRIORITY } = require("../config/constants");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String, required: true, trim: true,
      minlength: 3, maxlength: 100,
    },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    status: {
      type: String,
      enum: Object.values(TASK_STATUS),
      default: TASK_STATUS.TODO,
    },
    priority: {
      type: String,
      enum: Object.values(TASK_PRIORITY),
      default: TASK_PRIORITY.MEDIUM,
    },
    dueDate: { type: Date },
    tags: [{ type: String, trim: true, maxlength: 20 }],
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    isDeleted: { type: Boolean, default: false, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_, ret) => {
        ret.id = ret._id; delete ret._id; delete ret.__v; delete ret.isDeleted;
        return ret;
      },
    },
  }
);

// Soft-delete filter applied globally
taskSchema.pre(/^find/, function () {
  this.where({ isDeleted: { $ne: true } });
});

taskSchema.index({ owner: 1, status: 1 });
taskSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model("Task", taskSchema);