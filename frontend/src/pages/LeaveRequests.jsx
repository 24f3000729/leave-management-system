import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchLeaves, updateLeaveStatus } from '../redux/slices/leaveSlice';
import Badge from '../components/Badge';
import { TableSkeleton } from '../components/LoadingSkeleton';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineInboxIn, HiOutlineSearch, HiOutlineX, HiOutlineAdjustments } from 'react-icons/hi';
import dayjs from 'dayjs';

const VALID_STATUSES = ['Pending', 'Approved', 'Rejected', 'Hold', ''];

const LeaveRequests = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { leaves, loading, pages, currentPage } = useSelector((state) => state.leaves);

  const statusFromUrl = searchParams.get('status') || 'Pending';
  const initialStatus = VALID_STATUSES.includes(statusFromUrl) ? statusFromUrl : 'Pending';

  // Filters
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState(new Date().getFullYear().toString());

  // Pagination
  const [page, setPage] = useState(1);

  // Active drawer review details
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [managerRemark, setManagerRemark] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Sync status filter when URL query changes (e.g. notification bell / dashboard CTA)
  useEffect(() => {
    const urlStatus = searchParams.get('status');
    if (urlStatus && VALID_STATUSES.includes(urlStatus) && urlStatus !== statusFilter) {
      setStatusFilter(urlStatus);
      setPage(1);
    }
  }, [searchParams]);

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
    if (value) {
      setSearchParams({ status: value });
    } else {
      setSearchParams({});
    }
  };

  useEffect(() => {
    dispatch(fetchLeaves({
      status: statusFilter,
      employeeName: employeeSearch,
      month: filterMonth,
      year: filterYear,
      page: page,
      limit: 8
    }));
  }, [dispatch, statusFilter, employeeSearch, filterMonth, filterYear, page]);

  const openReviewDrawer = (leave) => {
    setSelectedLeave(leave);
    setManagerRemark(leave.managerRemark || '');
  };

  const handleAction = (status) => {
    if (!selectedLeave) return;
    setActionLoading(true);

    dispatch(updateLeaveStatus({
      id: selectedLeave._id,
      status: status,
      managerRemark: managerRemark
    }))
      .unwrap()
      .then(() => {
        toast.success(`Leave request ${status.toLowerCase()} successfully!`);
        setSelectedLeave(null);
        setActionLoading(false);
        // refresh list
        dispatch(fetchLeaves({
          status: statusFilter,
          employeeName: employeeSearch,
          month: filterMonth,
          year: filterYear,
          page: page,
          limit: 8
        }));
      })
      .catch((err) => {
        toast.error(err || 'Failed to update leave status');
        setActionLoading(false);
      });
  };

  const months = [
    { name: 'January', val: '1' }, { name: 'February', val: '2' }, { name: 'March', val: '3' },
    { name: 'April', val: '4' }, { name: 'May', val: '5' }, { name: 'June', val: '6' },
    { name: 'July', val: '7' }, { name: 'August', val: '8' }, { name: 'September', val: '9' },
    { name: 'October', val: '10' }, { name: 'November', val: '11' }, { name: 'December', val: '12' },
  ];

  const getInitials = (name) => {
    if (!name) return '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const serverUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col">
        <h1 className="text-2xl font-bold text-slate-800">Leave Applications</h1>
        <p className="text-sm text-slate-400 mt-1">Process pending employee leave requests and write remarks.</p>
      </div>

      {/* Advanced Filters */}
      <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-soft grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="relative">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Filter by employee name..."
            value={employeeSearch}
            onChange={(e) => { setEmployeeSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm font-semibold"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Hold">Hold</option>
          </select>
        </div>

        <div>
          <select
            value={filterMonth}
            onChange={(e) => { setFilterMonth(e.target.value); setPage(1); }}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
          >
            <option value="">All Months</option>
            {months.map(m => (
              <option key={m.val} value={m.val}>{m.name}</option>
            ))}
          </select>
        </div>

        <div>
          <input
            type="number"
            placeholder="Year (e.g. 2026)"
            value={filterYear}
            onChange={(e) => { setFilterYear(e.target.value); setPage(1); }}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
          />
        </div>
      </div>

      {/* Table grid */}
      {loading ? (
        <TableSkeleton rows={7} />
      ) : leaves.length === 0 ? (
        <div className="bg-white border border-slate-100 p-12 rounded-2xl shadow-soft text-center max-w-md mx-auto space-y-4">
          <div className="h-16 w-16 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <HiOutlineInboxIn className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">No requests found</h3>
            <p className="text-sm text-slate-400 mt-1">There are no leave requests matching the selected search criteria.</p>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Employee</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Subject</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Leave Type</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Duration</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {leaves.map((l) => {
                  const emp = l.employee || {};
                  const avatar = emp.profileImage ? `${serverUrl}${emp.profileImage}` : '';
                  return (
                    <tr key={l._id} className="hover:bg-slate-50/50 transition-colors text-sm">
                      <td className="px-6 py-4 flex items-center space-x-3">
                        <div className="h-9 w-9 rounded-xl border border-slate-100 flex items-center justify-center bg-brand-50 text-brand-600 font-bold text-xs overflow-hidden flex-shrink-0">
                          {avatar ? <img src={avatar} alt={emp.name} className="h-full w-full object-cover" /> : getInitials(emp.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 truncate">{emp.name || 'Unknown'}</p>
                          <p className="text-xs text-slate-400 truncate">{emp.department || 'HQ'}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-800">{l.subject}</td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{l.leaveType}</td>
                      <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                        <span className="font-semibold text-slate-700">{l.totalDays} Days</span>
                        <span className="text-xs text-slate-400 block mt-0.5">
                          {dayjs(l.startDate).format('DD MMM')} - {dayjs(l.endDate).format('DD MMM')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Badge status={l.status} />
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => openReviewDrawer(l)}
                          className="px-3.5 py-1.5 rounded-xl border border-brand-200 text-brand-700 bg-brand-50 hover:bg-brand-100 text-xs font-semibold transition-colors"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="px-6 py-4 border-t border-slate-100 flex justify-between items-center bg-slate-50/30">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-500 text-xs font-semibold bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                Previous
              </button>
              <span className="text-xs text-slate-400 font-semibold">
                Page {page} of {pages}
              </span>
              <button
                disabled={page === pages}
                onClick={() => setPage(p => Math.min(pages, p + 1))}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-500 text-xs font-semibold bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* Side Slide Drawer Overlay for Review */}
      {selectedLeave && (
        <>
          <div
            onClick={() => setSelectedLeave(null)}
            className="fixed inset-0 bg-slate-900/40 z-40"
          />
          <div
            className="fixed top-0 bottom-0 right-0 w-full max-w-lg bg-white z-50 shadow-2xl flex flex-col border-l border-slate-100"
          >
            <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100 bg-slate-50/50">
              <span className="text-sm font-bold text-slate-800">Review Leave Request</span>
              <button
                onClick={() => setSelectedLeave(null)}
                className="p-1 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
              >
                <HiOutlineX className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Employee Summary card */}
              <div className="flex items-center space-x-3 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                <div className="h-11 w-11 rounded-xl flex items-center justify-center bg-brand-100 text-brand-700 font-bold text-sm overflow-hidden flex-shrink-0">
                  {selectedLeave.employee.profileImage ? (
                    <img src={`${serverUrl}${selectedLeave.employee.profileImage}`} alt={selectedLeave.employee.name} className="h-full w-full object-cover" />
                  ) : (
                    getInitials(selectedLeave.employee.name)
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-800">{selectedLeave.employee.name}</p>
                  <p className="text-xs text-slate-400">{selectedLeave.employee.designation || 'Staff'} • {selectedLeave.employee.department || 'HQ'}</p>
                </div>
              </div>

              {/* Request Details */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Subject</label>
                  <p className="text-sm font-semibold text-slate-800">{selectedLeave.subject}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Leave Type</label>
                    <p className="text-sm font-medium text-slate-700">{selectedLeave.leaveType}</p>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Duration</label>
                    <p className="text-sm font-bold text-brand-600">{selectedLeave.totalDays} Days</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Start Date</label>
                    <p className="text-xs font-semibold text-slate-600">{dayjs(selectedLeave.startDate).format('DD MMM YYYY')}</p>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">End Date</label>
                    <p className="text-xs font-semibold text-slate-600">{dayjs(selectedLeave.endDate).format('DD MMM YYYY')}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Message / Reason</label>
                  <div className="text-xs text-slate-600 bg-slate-50 border border-slate-100 p-3 rounded-xl whitespace-pre-line leading-relaxed">
                    {selectedLeave.message}
                  </div>
                </div>
              </div>

              {/* Action Inputs */}
              <div className="space-y-4 border-t border-slate-100 pt-6">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Manager Remark</label>
                  <textarea
                    rows={3}
                    placeholder="Provide a reason for approval, rejection, or hold status..."
                    value={managerRemark}
                    onChange={(e) => setManagerRemark(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex flex-wrap gap-2.5">
              <button
                disabled={actionLoading}
                onClick={() => handleAction('Approved')}
                className="flex-1 min-w-[100px] px-4 py-2.5 rounded-xl text-white text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
              >
                Approve
              </button>
              <button
                disabled={actionLoading}
                onClick={() => handleAction('Hold')}
                className="flex-1 min-w-[100px] px-4 py-2.5 rounded-xl text-white text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50"
              >
                Hold
              </button>
              <button
                disabled={actionLoading}
                onClick={() => handleAction('Rejected')}
                className="flex-1 min-w-[100px] px-4 py-2.5 rounded-xl text-white text-xs font-semibold bg-rose-600 hover:bg-rose-700 transition-colors shadow-sm disabled:opacity-50"
              >
                Reject
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default LeaveRequests;
