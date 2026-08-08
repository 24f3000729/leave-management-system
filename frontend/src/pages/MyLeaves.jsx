import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchLeaves } from '../redux/slices/leaveSlice';
import Badge from '../components/Badge';
import { TableSkeleton } from '../components/LoadingSkeleton';
import { useNavigate } from 'react-router-dom';
import { HiOutlineCalendar, HiOutlineSearch, HiPlus } from 'react-icons/hi';
import dayjs from 'dayjs';

const MyLeaves = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { leaves, loading, pages, currentPage } = useSelector((state) => state.leaves);

  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  // Trigger search / filter on change
  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(fetchLeaves({
        status: statusFilter,
        subject: searchTerm,
        page: page,
        limit: 8
      }));
    }, 300);
    return () => clearTimeout(timer);
  }, [dispatch, statusFilter, searchTerm, page]);

  const filteredLeaves = leaves;

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pages) {
      setPage(newPage);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Leave Applications</h1>
          <p className="text-sm text-slate-400 mt-1">View the history and real-time status of all your applied leaves.</p>
        </div>
        <button
          onClick={() => navigate('/apply-leave')}
          className="inline-flex items-center px-4 py-2.5 rounded-xl text-white text-sm font-semibold bg-brand-600 hover:bg-brand-700 transition-colors shadow-sm"
        >
          <HiPlus className="h-4 w-4 mr-2" />
          Apply New Leave
        </button>
      </div>

      {/* Filters Area */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white border border-slate-100 p-4 rounded-2xl shadow-soft">
        <div className="relative flex-1">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Search by subject or leave type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
          />
        </div>
        <div className="w-full sm:w-48">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Hold">Hold</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <TableSkeleton />
      ) : filteredLeaves.length === 0 ? (
        /* Empty State */
        <div className="bg-white border border-slate-100 p-12 rounded-2xl shadow-soft text-center max-w-md mx-auto space-y-4">
          <div className="h-16 w-16 bg-brand-50 border border-brand-100 rounded-full flex items-center justify-center mx-auto text-brand-600">
            <HiOutlineCalendar className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">No applications found</h3>
            <p className="text-sm text-slate-400 mt-1">You haven't submitted any leave applications matching these criteria yet.</p>
          </div>
          <button
            onClick={() => navigate('/apply-leave')}
            className="inline-flex items-center px-4 py-2 rounded-xl text-white text-xs font-semibold bg-brand-600 hover:bg-brand-700 transition-colors shadow-sm"
          >
            Apply for Leave
          </button>
        </div>
      ) : (
        /* Table */
        <div className="bg-white border border-slate-100 rounded-2xl shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Subject</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Leave Type</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Dates</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Days</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Applied On</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Manager Remark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredLeaves.map((l) => (
                  <tr key={l._id} className="hover:bg-slate-50/50 transition-colors text-sm">
                    <td className="px-6 py-4 font-semibold text-slate-800">{l.subject}</td>
                    <td className="px-6 py-4 text-slate-500">{l.leaveType}</td>
                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                      {dayjs(l.startDate).format('DD MMM YYYY')} - {dayjs(l.endDate).format('DD MMM YYYY')}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{l.totalDays}</td>
                    <td className="px-6 py-4">
                      <Badge status={l.status} />
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {dayjs(l.createdAt).format('DD MMM YYYY')}
                    </td>
                    <td className="px-6 py-4 text-slate-500 max-w-xs truncate" title={l.managerRemark}>
                      {l.managerRemark || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {pages > 1 && (
            <div className="px-6 py-4 border-t border-slate-100 flex justify-between items-center bg-slate-50/30">
              <button
                disabled={page === 1}
                onClick={() => handlePageChange(page - 1)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-500 text-xs font-semibold bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                Previous
              </button>
              <span className="text-xs text-slate-400 font-semibold">
                Page {page} of {pages}
              </span>
              <button
                disabled={page === pages}
                onClick={() => handlePageChange(page + 1)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-500 text-xs font-semibold bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MyLeaves;
