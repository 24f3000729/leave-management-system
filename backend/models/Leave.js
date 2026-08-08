const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please associate an employee with the leave request'],
    },
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    startDate: {
      type: Date,
      required: [true, 'Please specify start date'],
    },
    endDate: {
      type: Date,
      required: [true, 'Please specify end date'],
    },
    totalDays: {
      type: Number,
      required: [true, 'Please specify total leave days'],
    },
    leaveType: {
      type: String,
      required: [true, 'Please specify leave type'],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, 'Please specify leave subject'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Please provide leave description/message'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Hold'],
      default: 'Pending',
    },
    managerRemark: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Leave = mongoose.model('Leave', leaveSchema);
module.exports = Leave;
