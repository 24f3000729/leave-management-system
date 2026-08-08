const User = require('../models/User');
const Leave = require('../models/Leave');
const catchAsync = require('../utils/catchAsync');

// Helper to check if a date is today
const isToday = (someDate) => {
  const today = new Date();
  const d = new Date(someDate);
  return d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear();
};

exports.getEmployeeDashboard = catchAsync(async (req, res, next) => {
  const currentYear = new Date().getFullYear();
  
  // Fetch all leaves for current employee
  const leaves = await Leave.find({ employee: req.user._id });

  let pending = 0;
  let approved = 0;
  let rejected = 0;
  let hold = 0;
  let totalApprovedDays = 0;

  leaves.forEach(l => {
    if (l.status === 'Pending') pending++;
    else if (l.status === 'Approved') {
      approved++;
      totalApprovedDays += l.totalDays;
    } else if (l.status === 'Rejected') rejected++;
    else if (l.status === 'Hold') hold++;
  });

  const totalAllowed = 24; // Standard annual quota
  const remaining = Math.max(0, totalAllowed - totalApprovedDays);

  // 1) Monthly Graph (Approved Leave days in current year)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyData = months.map(m => ({ name: m, days: 0 }));

  leaves.forEach(l => {
    if (l.status === 'Approved') {
      const start = new Date(l.startDate);
      if (start.getFullYear() === currentYear) {
        const monthIndex = start.getMonth();
        monthlyData[monthIndex].days += l.totalDays;
      }
    }
  });

  // 2) Yearly Graph
  const yearlyMap = {};
  leaves.forEach(l => {
    if (l.status === 'Approved') {
      const yr = new Date(l.startDate).getFullYear();
      yearlyMap[yr] = (yearlyMap[yr] || 0) + l.totalDays;
    }
  });
  const yearlyData = Object.keys(yearlyMap).map(yr => ({ name: yr, days: yearlyMap[yr] }));
  // Sort chronologically
  yearlyData.sort((a, b) => parseInt(a.name) - parseInt(b.name));

  // 3) Leave Status Chart
  const statusData = [
    { name: 'Approved', value: approved },
    { name: 'Pending', value: pending },
    { name: 'Rejected', value: rejected },
    { name: 'Hold', value: hold },
  ];

  res.status(200).json({
    status: 'success',
    data: {
      stats: {
        totalLeaves: totalAllowed,
        remainingLeaves: remaining,
        approvedDays: totalApprovedDays,
        pendingCount: pending,
        approvedCount: approved,
        rejectedCount: rejected,
        holdCount: hold,
      },
      charts: {
        monthlyLeaves: monthlyData,
        yearlyLeaves: yearlyData,
        statusDistribution: statusData,
      },
    },
  });
});

exports.getManagerDashboard = catchAsync(async (req, res, next) => {
  const currentYear = new Date().getFullYear();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  // 1) Total Active Employees
  const totalEmployees = await User.countDocuments({ type: 'employee', isActive: true, isDeleted: false });

  // 2) Pending Requests count
  const pendingRequests = await Leave.countDocuments({ status: 'Pending' });

  // 3) Today's Leave lists
  // Find all approved leaves covering today
  const leavesToday = await Leave.find({
    status: 'Approved',
    startDate: { $lte: todayEnd },
    endDate: { $gte: todayStart },
  }).populate('employee', 'name email department designation profileImage');

  const onLeaveTodayCount = leavesToday.length;
  const availableTodayCount = Math.max(0, totalEmployees - onLeaveTodayCount);

  // Extract employees on leave today
  const employeesOnLeaveToday = leavesToday.map(l => l.employee).filter(Boolean);

  // Extract available employees today
  // Find all active employees not in the on-leave list
  const onLeaveIds = employeesOnLeaveToday.map(e => e._id.toString());
  const employeesAvailableToday = await User.find({
    type: 'employee',
    isActive: true,
    isDeleted: false,
    _id: { $nin: onLeaveIds },
  }).select('name email department designation profileImage');

  // 4) Actions done today (status changed today)
  const approvedToday = await Leave.countDocuments({
    status: 'Approved',
    updatedAt: { $gte: todayStart, $lte: todayEnd },
  });

  const rejectedToday = await Leave.countDocuments({
    status: 'Rejected',
    updatedAt: { $gte: todayStart, $lte: todayEnd },
  });

  // 5) Monthly leave requests (Count of requests, all statuses, for current year)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyRequests = months.map(m => ({ name: m, count: 0 }));

  const allYearLeaves = await Leave.find({
    startDate: { $gte: new Date(currentYear, 0, 1) },
  });

  allYearLeaves.forEach(l => {
    const monthIndex = new Date(l.startDate).getMonth();
    monthlyRequests[monthIndex].count++;
  });

  // 6) Employee-wise leaves (Top 10 employees by approved leave days)
  const allLeaves = await Leave.find({ status: 'Approved' }).populate('employee', 'name');
  const employeeMap = {};

  allLeaves.forEach(l => {
    if (l.employee) {
      const empName = l.employee.name;
      employeeMap[empName] = (employeeMap[empName] || 0) + l.totalDays;
    }
  });

  const employeeWiseLeaves = Object.keys(employeeMap).map(name => ({
    name,
    days: employeeMap[name],
  }));
  // Sort descending and slice top 10
  employeeWiseLeaves.sort((a, b) => b.days - a.days);
  const topEmployeeLeaves = employeeWiseLeaves.slice(0, 10);

  // 7) Status distribution (Across all time)
  const pendingAll = await Leave.countDocuments({ status: 'Pending' });
  const approvedAll = await Leave.countDocuments({ status: 'Approved' });
  const rejectedAll = await Leave.countDocuments({ status: 'Rejected' });
  const holdAll = await Leave.countDocuments({ status: 'Hold' });

  const statusDistribution = [
    { name: 'Approved', value: approvedAll },
    { name: 'Pending', value: pendingAll },
    { name: 'Rejected', value: rejectedAll },
    { name: 'Hold', value: holdAll },
  ];

  res.status(200).json({
    status: 'success',
    data: {
      stats: {
        totalEmployees,
        availableToday: availableTodayCount,
        employeesOnLeave: onLeaveTodayCount,
        pendingRequests,
        approvedToday,
        rejectedToday,
      },
      attendance: {
        availableEmployees: employeesAvailableToday,
        onLeaveEmployees: employeesOnLeaveToday,
      },
      charts: {
        monthlyRequests,
        employeeWiseLeaves: topEmployeeLeaves,
        statusDistribution,
      },
    },
  });
});
