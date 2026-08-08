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
    </div>
  );
};

export default EmployeeDashboard;
