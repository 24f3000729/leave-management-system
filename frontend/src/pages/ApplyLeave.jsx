import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { applyLeave, clearLeaveError } from '../redux/slices/leaveSlice';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const ApplyLeave = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.leaves);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      startDate: '',
      endDate: '',
      totalDays: 0,
      leaveType: 'Casual',
      subject: '',
      message: '',
    }
  });

  const startDate = watch('startDate');
  const endDate = watch('endDate');

  // Auto calculate total days
  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end >= start) {
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        setValue('totalDays', diffDays);
      } else {
        setValue('totalDays', 0);
      }
    } else {
      setValue('totalDays', 0);
    }
  }, [startDate, endDate, setValue]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearLeaveError());
    }
  }, [error, dispatch]);

  const onSubmit = (data) => {
    if (data.totalDays <= 0) {
      toast.error('End date must be on or after start date');
      return;
    }
    dispatch(applyLeave(data))
      .unwrap()
      .then(() => {
        toast.success('Leave request submitted successfully!');
        navigate('/my-leaves');
      });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-col">
        <h1 className="text-2xl font-bold text-slate-800 font-sans">Apply for Leave</h1>
        <p className="text-sm text-slate-400 mt-1">Submit your request below. Your manager will review it and notify you of the status.</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-slate-100 p-8 rounded-2xl shadow-soft"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Dates grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Start Date
              </label>
              <input
                type="date"
                {...register('startDate', { required: 'Start date is required' })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm bg-slate-50/50 hover:bg-slate-50"
              />
              {errors.startDate && (
                <p className="mt-1 text-xs text-rose-500 font-medium">{errors.startDate.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                End Date
              </label>
              <input
                type="date"
                {...register('endDate', { required: 'End date is required' })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm bg-slate-50/50 hover:bg-slate-50"
              />
              {errors.endDate && (
                <p className="mt-1 text-xs text-rose-500 font-medium">{errors.endDate.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Total Days
              </label>
              <input
                type="number"
                disabled
                {...register('totalDays')}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 text-sm font-semibold text-center focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Leave Type
              </label>
              <select
                {...register('leaveType', { required: 'Leave type is required' })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm bg-slate-50/50 hover:bg-slate-50"
              >
                <option value="Casual">Casual Leave</option>
                <option value="Sick">Sick Leave</option>
                <option value="Paternity">Paternity Leave</option>
                <option value="Maternity">Maternity Leave</option>
                <option value="LWP">Leave Without Pay (LWP)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Subject
              </label>
              <input
                type="text"
                {...register('subject', { required: 'Subject is required' })}
                placeholder="Brief reason (e.g., Medical Checkup)"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm bg-slate-50/50 hover:bg-slate-50"
              />
              {errors.subject && (
                <p className="mt-1 text-xs text-rose-500 font-medium">{errors.subject.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Message / Description
            </label>
            <textarea
              rows={4}
              {...register('message', { required: 'Message description is required' })}
              placeholder="Provide details about your leave application..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm bg-slate-50/50 hover:bg-slate-50"
            />
            {errors.message && (
              <p className="mt-1 text-xs text-rose-500 font-medium">{errors.message.message}</p>
            )}
          </div>

          <div className="flex justify-end space-x-3 border-t border-slate-100 pt-6">
            <button
              type="button"
              onClick={() => navigate('/my-leaves')}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-500 text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold bg-brand-600 hover:bg-brand-700 transition-colors shadow-sm focus:ring-2 focus:ring-brand-500 flex items-center"
            >
              {loading && <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />}
              Submit Application
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default ApplyLeave;
