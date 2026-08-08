import React from 'react';

export const CardSkeleton = () => (
  <div className="animate-pulse bg-white border border-slate-100 p-6 rounded-2xl shadow-soft">
    <div className="flex justify-between items-center">
      <div className="space-y-3 flex-1">
        <div className="h-4 bg-slate-200 rounded w-1/3"></div>
        <div className="h-8 bg-slate-200 rounded w-1/2"></div>
      </div>
      <div className="h-12 w-12 bg-slate-200 rounded-xl"></div>
    </div>
  </div>
);

export const DashboardStatsSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
    <CardSkeleton />
    <CardSkeleton />
    <CardSkeleton />
    <CardSkeleton />
  </div>
);

export const TableRowSkeleton = () => (
  <tr className="animate-pulse border-b border-slate-100">
    <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-3/4"></div></td>
    <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-1/2"></div></td>
    <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-1/2"></div></td>
    <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-1/4"></div></td>
    <td className="px-6 py-4"><div className="h-6 bg-slate-200 rounded-full w-20"></div></td>
    <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-2/3"></div></td>
  </tr>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="bg-white border border-slate-100 rounded-2xl shadow-soft overflow-hidden">
    <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 animate-pulse">
      <div className="h-5 bg-slate-200 rounded w-1/4"></div>
      <div className="h-9 bg-slate-200 rounded w-1/3"></div>
    </div>
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-100">
        <thead>
          <tr className="bg-slate-50/50 animate-pulse">
            <th className="px-6 py-3"><div className="h-4 bg-slate-200 rounded w-1/2"></div></th>
            <th className="px-6 py-3"><div className="h-4 bg-slate-200 rounded w-1/3"></div></th>
            <th className="px-6 py-3"><div className="h-4 bg-slate-200 rounded w-1/3"></div></th>
            <th className="px-6 py-3"><div className="h-4 bg-slate-200 rounded w-1/4"></div></th>
            <th className="px-6 py-3"><div className="h-4 bg-slate-200 rounded w-1/3"></div></th>
            <th className="px-6 py-3"><div className="h-4 bg-slate-200 rounded w-1/2"></div></th>
          </tr>
        </thead>
        <tbody>
          {Array(rows).fill(null).map((_, idx) => (
            <TableRowSkeleton key={idx} />
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const ChartSkeleton = () => (
  <div className="animate-pulse bg-white border border-slate-100 p-6 rounded-2xl shadow-soft h-[350px] flex flex-col justify-between">
    <div className="h-4 bg-slate-200 rounded w-1/4 mb-4"></div>
    <div className="flex-1 flex items-end space-x-4">
      <div className="h-[20%] w-[10%] bg-slate-200 rounded-t"></div>
      <div className="h-[50%] w-[10%] bg-slate-200 rounded-t"></div>
      <div className="h-[80%] w-[10%] bg-slate-200 rounded-t"></div>
      <div className="h-[40%] w-[10%] bg-slate-200 rounded-t"></div>
      <div className="h-[90%] w-[10%] bg-slate-200 rounded-t"></div>
      <div className="h-[30%] w-[10%] bg-slate-200 rounded-t"></div>
    </div>
    <div className="h-3 bg-slate-200 rounded w-full mt-4"></div>
  </div>
);
