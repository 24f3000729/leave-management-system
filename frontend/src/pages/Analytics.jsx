import React, { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import StatCard from '../components/StatCard';
import { DashboardStatsSkeleton, ChartSkeleton } from '../components/LoadingSkeleton';
import { HiOutlineCalendar, HiOutlineTrendingUp, HiOutlineChartBar } from 'react-icons/hi';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient.get('/dashboard/employee')
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching employee analytics', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 bg-slate-200 w-1/4 rounded mb-6 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <DashboardStatsSkeleton />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const charts = data?.charts || {};

  const monthlyLeaves = charts.monthlyLeaves || [];
  const yearlyLeaves = charts.yearlyLeaves || [];

  // Calculate leaves taken this month and this year
  const currentMonthIdx = new Date().getMonth();
  const currentMonthName = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][currentMonthIdx];
  
  const leavesThisMonth = monthlyLeaves[currentMonthIdx]?.days || 0;
  const leavesThisYear = stats.approvedDays || 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col">
        <h1 className="text-2xl font-bold text-slate-800">Leave Analytics</h1>
        <p className="text-sm text-slate-400 mt-1">Detailed statistical insights into your leaves taken this month, year, and historical trends.</p>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Leaves This Month"
          value={`${leavesThisMonth} Days`}
          icon={HiOutlineCalendar}
          color="brand"
          subtext={`For the month of ${currentMonthName}`}
        />
        <StatCard
          title="Leaves This Year"
          value={`${leavesThisYear} Days`}
          icon={HiOutlineTrendingUp}
          color="indigo"
          subtext={`Current active year`}
        />
        <StatCard
          title="Remaining Balance"
          value={`${stats.remainingLeaves} Days`}
          icon={HiOutlineChartBar}
          color="emerald"
          subtext={`Annual leave quota left`}
        />
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Graph */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Monthly Leave Graph (Current Year)</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyLeaves} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorDaysAnalytics" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} stroke="#94A3B8" />
                <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#94A3B8" allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                <Area type="monotone" dataKey="days" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorDaysAnalytics)" name="Leave Days" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Yearly Graph */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Yearly Leave Graph (Approved)</h3>
          <div className="h-[300px]">
            {yearlyLeaves.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">No yearly history available</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yearlyLeaves} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} stroke="#94A3B8" />
                  <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#94A3B8" allowDecimals={false} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                  <Bar dataKey="days" fill="#6366F1" radius={[4, 4, 0, 0]} barSize={35} name="Leave Days" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
