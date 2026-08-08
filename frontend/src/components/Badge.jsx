import React from 'react';

const Badge = ({ status }) => {
  const styles = {
    Pending: 'bg-amber-50 text-amber-700 border-amber-200/50',
    Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200/50',
    Rejected: 'bg-rose-50 text-rose-700 border-rose-200/50',
    Hold: 'bg-indigo-50 text-indigo-700 border-indigo-200/50',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
      <span className={`h-1.5 w-1.5 rounded-full mr-1.5 ${
        status === 'Pending' ? 'bg-amber-500' :
        status === 'Approved' ? 'bg-emerald-500' :
        status === 'Rejected' ? 'bg-rose-500' :
        status === 'Hold' ? 'bg-indigo-500' : 'bg-slate-400'
      }`}></span>
      {status}
    </span>
  );
};

export default Badge;
