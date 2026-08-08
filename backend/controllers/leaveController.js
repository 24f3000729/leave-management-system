const Leave = require('../models/Leave');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const emailService = require('../services/emailService');

const ANNUAL_LEAVE_QUOTA = 24;

exports.applyLeave = catchAsync(async (req, res, next) => {
  const { startDate, endDate, leaveType, subject, message } = req.body;

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return next(new AppError('Invalid start or end date', 400));
  }

  if (end < start) {
    return next(new AppError('End date cannot be before start date', 400));
  }

  const diffTime = Math.abs(end - start);
  const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

  // Block overlapping Pending / Approved / Hold leaves
  const overlapping = await Leave.findOne({
    employee: req.user._id,
    status: { $in: ['Pending', 'Approved', 'Hold'] },
    startDate: { $lte: end },
    endDate: { $gte: start },
  });

  if (overlapping) {
    return next(
      new AppError(
        'You already have a leave request overlapping these dates',
        400
      )
    );
  }

  // Enforce annual quota (approved + pending days in current year)
  const currentYear = new Date().getFullYear();
  const yearStart = new Date(currentYear, 0, 1);
  const yearEnd = new Date(currentYear, 11, 31, 23, 59, 59);

  const yearLeaves = await Leave.find({
    employee: req.user._id,
    status: { $in: ['Approved', 'Pending'] },
    startDate: { $gte: yearStart, $lte: yearEnd },
  });

  const usedDays = yearLeaves.reduce((sum, leave) => sum + leave.totalDays, 0);
  if (usedDays + totalDays > ANNUAL_LEAVE_QUOTA) {
    const remaining = Math.max(0, ANNUAL_LEAVE_QUOTA - usedDays);
    return next(
      new AppError(
        `Insufficient leave balance. You have ${remaining} day(s) remaining of ${ANNUAL_LEAVE_QUOTA} this year.`,
        400
      )
    );
  }

  const manager = await User.findOne({
    type: 'manager',
    isActive: true,
    isDeleted: false,
  });

  const newLeave = await Leave.create({
    employee: req.user._id,
    manager: manager ? manager._id : null,
    startDate,
    endDate,
    totalDays,
    leaveType,
    subject,
    message,
    status: 'Pending',
  });

  if (manager) {
    await emailService.sendLeaveAppliedEmail(
      manager.email,
      manager.name,
      req.user.name,
      startDate,
      endDate
    );
  }

  res.status(201).json({
    status: 'success',
    data: {
      leave: newLeave,
    },
  });
});

exports.getLeaves = catchAsync(async (req, res, next) => {
  const filterQuery = {};

  if (req.user.type === 'employee') {
    filterQuery.employee = req.user._id;
  } else if (req.query.employeeName) {
    const matchingEmployees = await User.find({
      name: { $regex: req.query.employeeName, $options: 'i' },
      type: 'employee',
      isDeleted: false,
    });
    const employeeIds = matchingEmployees.map((emp) => emp._id);
    filterQuery.employee = { $in: employeeIds };
  }

  if (req.query.status) {
    filterQuery.status = req.query.status;
  }

  if (req.query.subject) {
    filterQuery.subject = { $regex: req.query.subject, $options: 'i' };
  }

  if (req.query.year) {
    const year = parseInt(req.query.year, 10);
    let startRange;
    let endRange;

    if (req.query.month) {
      const month = parseInt(req.query.month, 10) - 1;
      startRange = new Date(year, month, 1);
      endRange = new Date(year, month + 1, 0, 23, 59, 59);
    } else {
      startRange = new Date(year, 0, 1);
      endRange = new Date(year, 11, 31, 23, 59, 59);
    }

    filterQuery.startDate = { $gte: startRange, $lte: endRange };
  }

  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const leaves = await Leave.find(filterQuery)
    .populate('employee', 'name email department designation profileImage')
    .populate('manager', 'name email')
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  const totalLeaves = await Leave.countDocuments(filterQuery);

  res.status(200).json({
    status: 'success',
    results: leaves.length,
    total: totalLeaves,
    pages: Math.ceil(totalLeaves / limit),
    currentPage: page,
    data: {
      leaves,
    },
  });
});

exports.getLeaveById = catchAsync(async (req, res, next) => {
  const leave = await Leave.findById(req.params.id)
    .populate('employee', 'name email department designation profileImage')
    .populate('manager', 'name email');

  if (!leave) {
    return next(new AppError('No leave request found with that ID', 404));
  }

  if (
    req.user.type === 'employee' &&
    leave.employee._id.toString() !== req.user._id.toString()
  ) {
    return next(
      new AppError('You do not have permission to view this leave request', 403)
    );
  }

  res.status(200).json({
    status: 'success',
    data: {
      leave,
    },
  });
});

exports.updateLeaveStatus = catchAsync(async (req, res, next) => {
  const { status, managerRemark } = req.body;

  const leave = await Leave.findById(req.params.id).populate(
    'employee',
    'name email'
  );
  if (!leave) {
    return next(new AppError('No leave request found with that ID', 404));
  }

  leave.status = status;
  leave.managerRemark = managerRemark || '';
  leave.manager = req.user._id;

  await leave.save();

  await emailService.sendLeaveStatusChangedEmail(
    leave.employee.email,
    leave.employee.name,
    status,
    managerRemark
  );

  res.status(200).json({
    status: 'success',
    data: {
      leave,
    },
  });
});

exports.getLeaveHistory = catchAsync(async (req, res, next) => {
  const { employeeId } = req.params;

  if (
    req.user.type === 'employee' &&
    req.user._id.toString() !== employeeId
  ) {
    return next(
      new AppError("You do not have permission to view this user's history", 403)
    );
  }

  const leaves = await Leave.find({ employee: employeeId })
    .populate('manager', 'name email')
    .sort('-createdAt');

  res.status(200).json({
    status: 'success',
    results: leaves.length,
    data: {
      leaves,
    },
  });
});
