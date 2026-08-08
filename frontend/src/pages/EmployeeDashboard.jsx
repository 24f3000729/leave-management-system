import React, { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import StatCard from '../components/StatCard';
import { DashboardStatsSkeleton, ChartSkeleton } from '../components/LoadingSkeleton';
import {
  HiOutlineClipboardList,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineClock,
  HiOutlineShieldCheck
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
  Legend,
  AreaChart,
  Area
} from 'recharts';

const COLORS = ['#10B981', '#F59E0B', '#EF4444', '#6366F1'];

const EmployeeDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient.get('/dashboard/employee')
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching employee dashboard stats', err);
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
  const charts = data?.charts || {};

  const monthlyData = charts.monthlyLeaves || [];
  const yearlyData = charts.yearlyLeaves || [];
  const statusData = charts.statusDistribution || [];

  return (
    <div className="space-y-8">
      {/* Welcome Card */}
      <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft flex items-center justify-between premium-gradient">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Your Leave Overview</h1>
          <p className="text-sm text-slate-400 mt-1">Track and manage your leave balances, history, and applications.</p>
        </div>
        <div className="hidden sm:flex items-center space-x-2 text-brand-600 bg-brand-50 border border-brand-100 py-1.5 px-3 rounded-xl text-xs font-semibold">
          <HiOutlineShieldCheck className="h-4 w-4" />
          <span>Active Quota 2026</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard
          title="Remaining Leaves"
          value={`${stats.remainingLeaves} Days`}
          icon={HiOutlineClock}
          color="brand"
          subtext={`Out of ${stats.totalLeaves} total`}
        />
        <StatCard
          title="Approved Leaves"
          value={`${stats.approvedCount}`}
          icon={HiOutlineCheckCircle}
          color="emerald"
          subtext={`${stats.approvedDays || 0} days taken`}
        />
        <StatCard
          title="Pending Requests"
          value={stats.pendingCount}
          icon={HiOutlineClipboardList}
          color="amber"
        />
        <StatCard
          title="Hold Requests"
          value={stats.holdCount}
          icon={HiOutlineClipboardList}
          color="indigo"
        />
        <StatCard
          title="Rejected Requests"
          value={stats.rejectedCount}
          icon={HiOutlineXCircle}
          color="rose"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Monthly Bar Chart */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft lg:col-span-2">
          <h3 className="text-base font-bold text-slate-800 mb-4">Approved Leaves by Month</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorDays" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} stroke="#94A3B8" />
                <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="#94A3B8" allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                <Area type="monotone" dataKey="days" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorDays)" name="Leave Days" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution Pie Chart */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 mb-4">Request Status Distribution</h3>
          </div>
          <div className="h-[200px] flex items-center justify-center">
            {statusData.reduce((acc, curr) => acc + curr.value, 0) === 0 ? (
              <p className="text-sm text-slate-400 text-center">No leaves applied yet</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData.filter(d => d.value > 0)}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {statusData.filter(d => d.value > 0).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} Requests`]} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
            {statusData.map((item, idx) => (
              <div key={item.name} className="flex items-center space-x-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
                <span className="text-slate-500 font-medium">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>

        {/* Yearly Bar Chart */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft lg:col-span-3">
          <h3 className="text-base font-bold text-slate-800 mb-4">Approved Leaves by Year</h3>
          <div className="h-[250px]">
            {yearlyData.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <p className="text-sm text-slate-400">No yearly history available</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yearlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} stroke="#94A3B8" />
                  <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="#94A3B8" allowDecimals={false} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                  <Bar dataKey="days" fill="#6366F1" radius={[4, 4, 0, 0]} barSize={40} name="Leave Days" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
