import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import Badge from '../components/Badge';
import StatCard from '../components/StatCard';
import { TableSkeleton, ChartSkeleton } from '../components/LoadingSkeleton';
import {
  HiOutlineChevronLeft,
  HiOutlineCalendar,
  HiOutlineMail,
  HiOutlineBriefcase,
  HiOutlineOfficeBuilding
} from 'react-icons/hi';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area
} from 'recharts';
import dayjs from 'dayjs';

const EmployeeHistory = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axiosClient.get(`/employee/${id}`),
      axiosClient.get(`/leave/history/${id}`)
    ])
      .then(([empRes, historyRes]) => {
        setEmployee(empRes.data.employee);
        setLeaves(historyRes.data.leaves);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching employee history details', err);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-24 bg-slate-200 rounded animate-pulse" />
        <div className="h-24 bg-slate-200 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {Array(4).fill(null).map((_, idx) => <div key={idx} className="h-28 bg-slate-200 rounded-2xl animate-pulse" />)}
        </div>
        <ChartSkeleton />
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="text-center p-12 bg-white border rounded-2xl shadow-soft">
        <h3 className="text-base font-bold text-slate-800">Employee not found</h3>
        <button onClick={() => navigate('/employees')} className="mt-4 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-semibold">
          Back to Directory
        </button>
      </div>
    );
  }

  // Calculate statistics
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  let pendingCount = 0;
  let approvedCount = 0;
  let rejectedCount = 0;
  let holdCount = 0;

  let totalLeavesApprovedDays = 0;
  let monthLeavesDays = 0;
  let yearLeavesDays = 0;

  leaves.forEach(l => {
    if (l.status === 'Pending') pendingCount++;
    else if (l.status === 'Approved') {
      approvedCount++;
      totalLeavesApprovedDays += l.totalDays;

      const startDate = new Date(l.startDate);
      if (startDate.getFullYear() === currentYear) {
        yearLeavesDays += l.totalDays;
        if (startDate.getMonth() === currentMonth) {
          monthLeavesDays += l.totalDays;
        }
      }
    } else if (l.status === 'Rejected') rejectedCount++;
    else if (l.status === 'Hold') holdCount++;
  });

  // Monthly Chart Approved days
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyChartData = months.map(m => ({ name: m, days: 0 }));
  leaves.forEach(l => {
    if (l.status === 'Approved') {
      const start = new Date(l.startDate);
      if (start.getFullYear() === currentYear) {
        const mIdx = start.getMonth();
        monthlyChartData[mIdx].days += l.totalDays;
      }
    }
  });

  // Yearly Chart Approved days
  const yearlyMap = {};
  leaves.forEach(l => {
    if (l.status === 'Approved') {
      const yr = new Date(l.startDate).getFullYear();
      yearlyMap[yr] = (yearlyMap[yr] || 0) + l.totalDays;
    }
  });
  const yearlyChartData = Object.keys(yearlyMap).map(yr => ({ name: yr, days: yearlyMap[yr] }));
  yearlyChartData.sort((a, b) => parseInt(a.name) - parseInt(b.name));

  const serverUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';
  const avatarUrl = employee.profileImage ? `${serverUrl}${employee.profileImage}` : '';

  const getInitials = (name) => {
    if (!name) return '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="space-y-8">
      {/* Back button */}
      <div>
        <button
          onClick={() => navigate('/employees')}
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <HiOutlineChevronLeft className="h-4 w-4 mr-1" />
          Back to Directory
        </button>
      </div>

      {/* Profile summary card */}
      <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6 premium-gradient">
        <div className="flex items-center space-x-4">
          <div className="h-16 w-16 rounded-2xl border border-slate-100 flex items-center justify-center bg-brand-50 text-brand-600 font-bold text-xl overflow-hidden flex-shrink-0">
            {avatarUrl ? <img src={avatarUrl} alt={employee.name} className="h-full w-full object-cover" /> : getInitials(employee.name)}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">{employee.name}</h1>
            <p className="text-xs text-slate-400 mt-1 capitalize">{employee.type}</p>
            <div className="flex flex-wrap gap-4 mt-2 text-xs text-slate-500 font-medium">
              <span className="flex items-center"><HiOutlineMail className="h-4 w-4 mr-1" /> {employee.email}</span>
              <span className="flex items-center"><HiOutlineOfficeBuilding className="h-4 w-4 mr-1" /> {employee.department || 'HQ'}</span>
              <span className="flex items-center"><HiOutlineBriefcase className="h-4 w-4 mr-1" /> {employee.designation || 'Staff'}</span>
            </div>
          </div>
        </div>
        <div className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${employee.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-400 border-slate-200'}`}>
          {employee.isActive ? 'Account Active' : 'Account Disabled'}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <StatCard title="Approved Leaves Taken" value={`${totalLeavesApprovedDays} Days`} color="emerald" subtext={`${approvedCount} applications approved`} />
        <StatCard title="Leaves This Month" value={`${monthLeavesDays} Days`} color="brand" subtext="Current active month" />
        <StatCard title="Leaves This Year" value={`${yearLeavesDays} Days`} color="indigo" subtext="Current active year" />
        <StatCard title="Pending / Hold" value={`${pendingCount} / ${holdCount}`} color="amber" subtext="Requires review" />
      </div>

      {/* Graphs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Bar */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Monthly Leave Report (Current Year)</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorDaysHist" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} stroke="#94A3B8" />
                <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#94A3B8" allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                <Area type="monotone" dataKey="days" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorDaysHist)" name="Leave Days" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Yearly Bar */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Yearly Leave Report</h3>
          <div className="h-[250px]">
            {yearlyChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">No yearly history available</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yearlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} stroke="#94A3B8" />
                  <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#94A3B8" allowDecimals={false} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                  <Bar dataKey="days" fill="#6366F1" radius={[4, 4, 0, 0]} barSize={30} name="Leave Days" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Complete Leave History table list */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-800">Complete Leave Logs</h3>
        </div>
        {leaves.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">No leave requests found for this employee.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Subject</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Leave Type</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Dates</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Days</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Manager Remark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {leaves.map((l) => (
                  <tr key={l._id} className="hover:bg-slate-50/50 transition-colors text-sm">
                    <td className="px-6 py-4 font-semibold text-slate-800">{l.subject}</td>
                    <td className="px-6 py-4 text-slate-500 font-medium">{l.leaveType}</td>
                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                      {dayjs(l.startDate).format('DD MMM YYYY')} - {dayjs(l.endDate).format('DD MMM YYYY')}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{l.totalDays}</td>
                    <td className="px-6 py-4">
                      <Badge status={l.status} />
                    </td>
                    <td className="px-6 py-4 text-slate-500 max-w-xs truncate" title={l.managerRemark}>
                      {l.managerRemark || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeHistory;
