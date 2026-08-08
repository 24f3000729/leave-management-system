import React, { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import StatCard from '../components/StatCard';
import { DashboardStatsSkeleton, ChartSkeleton } from '../components/LoadingSkeleton';
import { useNavigate } from 'react-router-dom';
import {
  HiOutlineUsers,
  HiOutlineBadgeCheck,
  HiOutlineUserRemove,
  HiOutlineInboxIn,
  HiOutlineThumbUp,
  HiOutlineThumbDown
} from 'react-icons/hi';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const COLORS = ['#10B981', '#F59E0B', '#EF4444', '#6366F1'];

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attendanceTab, setAttendanceTab] = useState('available');

  useEffect(() => {
    axiosClient.get('/dashboard/manager')
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching manager dashboard stats', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div>
        <div className="h-10 bg-slate-200 w-1/4 rounded mb-6 animate-pulse" />
        <DashboardStatsSkeleton />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const attendance = data?.attendance || {};
  const charts = data?.charts || {};

  const monthlyRequests = charts.monthlyRequests || [];
  const employeeWiseLeaves = charts.employeeWiseLeaves || [];
  const statusDistribution = charts.statusDistribution || [];

  const availableEmployees = attendance.availableEmployees || [];
  const onLeaveEmployees = attendance.onLeaveEmployees || [];

  const serverUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';

  const getInitials = (name) => {
    if (!name) return '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="space-y-8">
      {/* Welcome & Quick Link */}
      <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4 premium-gradient">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">HR Analytics & Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">Review pending leave applications, manage employee headcount, and check attendance trends.</p>
        </div>
        {stats.pendingRequests > 0 && (
          <button
            onClick={() => navigate('/leave-requests?status=Pending')}
            className="flex-shrink-0 inline-flex items-center px-4 py-2.5 rounded-xl text-white text-sm font-semibold bg-brand-600 hover:bg-brand-700 transition-colors shadow-sm focus:ring-2 focus:ring-brand-500"
          >
            Review {stats.pendingRequests} Pending Requests
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6">
        <StatCard
          title="Total Employees"
          value={stats.totalEmployees}
          icon={HiOutlineUsers}
          color="slate"
        />
        <StatCard
          title="Available Today"
          value={stats.availableToday}
          icon={HiOutlineBadgeCheck}
          color="emerald"
        />
        <StatCard
          title="On Leave Today"
          value={stats.employeesOnLeave}
          icon={HiOutlineUserRemove}
          color="rose"
        />
        <StatCard
          title="Pending Requests"
          value={stats.pendingRequests}
          icon={HiOutlineInboxIn}
          color="amber"
        />
        <StatCard
          title="Approved Today"
          value={stats.approvedToday}
          icon={HiOutlineThumbUp}
          color="emerald"
          subtext="Actioned today"
        />
        <StatCard
          title="Rejected Today"
          value={stats.rejectedToday}
          icon={HiOutlineThumbDown}
          color="rose"
          subtext="Actioned today"
        />
      </div>

      {/* Attendance & Status Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Today's Attendance lists */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft flex flex-col h-[400px]">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
            <h3 className="text-sm font-bold text-slate-800">Today's Attendance</h3>
            <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setAttendanceTab('available')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${attendanceTab === 'available' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
              >
                Available ({availableEmployees.length})
              </button>
              <button
                onClick={() => setAttendanceTab('onLeave')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${attendanceTab === 'onLeave' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
              >
                On Leave ({onLeaveEmployees.length})
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {attendanceTab === 'available' ? (
              availableEmployees.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-400 text-xs">No employees available today</div>
              ) : (
                availableEmployees.map((emp) => {
                  const avatar = emp.profileImage ? `${serverUrl}${emp.profileImage}` : '';
                  return (
                    <div key={emp._id} className="flex items-center space-x-3 p-2 hover:bg-slate-50 rounded-xl transition-colors">
                      <div className="h-9 w-9 rounded-xl border border-slate-100 flex items-center justify-center bg-emerald-50 text-emerald-600 font-bold text-xs overflow-hidden flex-shrink-0">
                        {avatar ? <img src={avatar} alt={emp.name} className="h-full w-full object-cover" /> : getInitials(emp.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-800 truncate">{emp.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{emp.designation || 'Staff'} • {emp.department || 'HQ'}</p>
                      </div>
                    </div>
                  );
                })
              )
            ) : (
              onLeaveEmployees.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-400 text-xs">No employees on leave today</div>
              ) : (
                onLeaveEmployees.map((emp) => {
                  const avatar = emp.profileImage ? `${serverUrl}${emp.profileImage}` : '';
                  return (
                    <div key={emp._id} className="flex items-center space-x-3 p-2 hover:bg-slate-50 rounded-xl transition-colors">
                      <div className="h-9 w-9 rounded-xl border border-slate-100 flex items-center justify-center bg-rose-50 text-rose-600 font-bold text-xs overflow-hidden flex-shrink-0">
                        {avatar ? <img src={avatar} alt={emp.name} className="h-full w-full object-cover" /> : getInitials(emp.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-800 truncate">{emp.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{emp.designation || 'Staff'} • {emp.department || 'HQ'}</p>
                      </div>
                    </div>
                  );
                })
              )
            )}
          </div>
        </div>

        {/* Monthly Leave Requests Bar Chart */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft lg:col-span-2 h-[400px] flex flex-col">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Monthly Leave Requests (Current Year)</h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyRequests} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} stroke="#94A3B8" />
                <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#94A3B8" allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={25} name="Total Applications" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Employee Wise Leaves Chart */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft lg:col-span-2 h-[350px] flex flex-col">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Top Employees by Leaves Approved</h3>
          <div className="flex-1 min-h-0">
            {employeeWiseLeaves.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">No approved leaves record yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={employeeWiseLeaves} layout="vertical" margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                  <XAxis type="number" tickLine={false} axisLine={false} fontSize={11} stroke="#94A3B8" />
                  <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} fontSize={11} stroke="#94A3B8" width={90} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                  <Bar dataKey="days" fill="#6366F1" radius={[0, 4, 4, 0]} barSize={15} name="Leave Days" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Status Distribution Pie Chart */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft h-[350px] flex flex-col justify-between">
          <h3 className="text-sm font-bold text-slate-800">Overall Leave Status Distribution</h3>
          <div className="flex-1 flex items-center justify-center">
            {statusDistribution.reduce((acc, curr) => acc + curr.value, 0) === 0 ? (
              <p className="text-xs text-slate-400 text-center">No applications recorded</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistribution.filter(d => d.value > 0)}
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {statusDistribution.filter(d => d.value > 0).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} Requests`]} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs border-t border-slate-100 pt-3">
            {statusDistribution.map((item, idx) => (
              <div key={item.name} className="flex items-center space-x-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
                <span className="text-slate-500 font-medium">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboard;
