const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const emailService = require('../services/emailService');

exports.addEmployee = catchAsync(async (req, res, next) => {
  const { name, email, department, designation } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    if (existingUser.isDeleted) {
      existingUser.isDeleted = false;
      existingUser.isActive = true;
      existingUser.name = name;
      existingUser.department = department || '';
      existingUser.designation = designation || '';
      existingUser.password = '1234';
      await existingUser.save();

      await emailService.sendWelcomeEmail(email, name, '1234');
      return res.status(200).json({
        status: 'success',
        data: {
          user: existingUser,
        },
      });
    }
    return next(new AppError('An employee with this email already exists', 400));
  }

  const defaultPassword = '1234';
  const newEmployee = await User.create({
    name,
    email,
    password: defaultPassword,
    type: 'employee',
    department: department || '',
    designation: designation || '',
  });

  await emailService.sendWelcomeEmail(email, name, defaultPassword);

  res.status(201).json({
    status: 'success',
    data: {
      user: newEmployee,
    },
  });
});

exports.getEmployees = catchAsync(async (req, res, next) => {
  const employees = await User.find({
    type: 'employee',
    isDeleted: false,
  }).sort('-createdAt');

  res.status(200).json({
    status: 'success',
    results: employees.length,
    data: {
      employees,
    },
  });
});

exports.getEmployeeById = catchAsync(async (req, res, next) => {
  const employee = await User.findOne({ _id: req.params.id, isDeleted: false });
  if (!employee) {
    return next(new AppError('No employee found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      employee,
    },
  });
});

exports.updateEmployee = catchAsync(async (req, res, next) => {
  const { name, email, department, designation, isActive } = req.body;

  // Security check: Employee can only update themselves
  if (req.user.type === 'employee' && req.user._id.toString() !== req.params.id) {
    return next(new AppError('You do not have permission to update this user profile', 403));
  }

  const employee = await User.findOne({ _id: req.params.id, isDeleted: false });
  if (!employee) {
    return next(new AppError('No employee found with that ID', 404));
  }

  if (name) employee.name = name;
  if (email) employee.email = email;
  if (department !== undefined) employee.department = department;
  if (designation !== undefined) employee.designation = designation;
  
  // Only managers can change active status
  if (isActive !== undefined && req.user.type === 'manager') {
    employee.isActive = isActive;
  }

  if (req.file) {
    employee.profileImage = `/uploads/${req.file.filename}`;
  }

  await employee.save();

  res.status(200).json({
    status: 'success',
    data: {
      employee,
    },
  });
});

exports.deleteEmployee = catchAsync(async (req, res, next) => {
  const employee = await User.findOne({
    _id: req.params.id,
    type: 'employee',
    isDeleted: false,
  });
  if (!employee) {
    return next(new AppError('No employee found with that ID', 404));
  }

  employee.isDeleted = true;
  employee.isActive = false;
  await employee.save();

  res.status(200).json({
    status: 'success',
    message: 'Employee soft-deleted successfully',
  });
});
