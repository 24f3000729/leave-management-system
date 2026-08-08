import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { HiMenuAlt1, HiOutlineBell } from 'react-icons/hi';
import { fetchLeaves } from '../redux/slices/leaveSlice';

const Header = ({ isCollapsed, setIsCollapsed, toggleMobileSidebar }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (user?.type === 'manager') {
      dispatch(fetchLeaves({ status: 'Pending', limit: 1 }))
        .unwrap()
        .then((res) => {
          setPendingCount(res.total);
        })
        .catch(() => {});
    }
  }, [user, dispatch]);

  const handleNotificationClick = () => {
    if (user?.type === 'manager') {
      navigate('/leave-requests?status=Pending');
    }
  };

  const getInitials = (name) => {
    if (!name) return '';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const serverUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';
  const avatarUrl = user?.profileImage ? `${serverUrl}${user.profileImage}` : '';

  return (
    <header className="h-16 bg-white border-b border-slate-100 px-6 flex justify-between items-center sticky top-0 z-20">
      <div className="flex items-center space-x-4">
        <button
          onClick={toggleMobileSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors"
        >
          <HiMenuAlt1 className="h-6 w-6" />
        </button>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:block p-2 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors"
        >
          <HiMenuAlt1 className="h-5 w-5" />
        </button>

        <div className="hidden sm:block">
          <h2 className="text-sm font-semibold text-slate-800">
            Welcome, {user?.name}
          </h2>
          {(user?.designation || user?.department) && (
            <p className="text-xs text-slate-400">
              {user.designation} {user.designation && user.department && '•'} {user.department}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {user?.type === 'manager' && (
          <button
            onClick={handleNotificationClick}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all duration-200 relative group"
          >
            <HiOutlineBell className="h-5 w-5" />
            {pendingCount > 0 && (
              <>
                <span className="absolute top-1 right-1 h-4 w-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center border-2 border-white animate-pulse">
                  {pendingCount}
                </span>
                <div className="absolute top-12 right-0 bg-slate-950 text-white text-[11px] font-semibold py-1.5 px-3 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  You have {pendingCount} new leave requests.
                </div>
              </>
            )}
          </button>
        )}

        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/profile')}>
          <div className="h-9 w-9 rounded-xl border border-slate-100 flex items-center justify-center bg-brand-50 text-brand-600 font-bold text-sm overflow-hidden flex-shrink-0">
            {avatarUrl ? (
              <img src={avatarUrl} alt={user?.name} className="h-full w-full object-cover" />
            ) : (
              getInitials(user?.name)
            )}
          </div>
          <div className="text-left hidden md:block">
            <p className="text-xs font-medium text-slate-700">{user?.name}</p>
            <p className="text-[10px] text-slate-400 capitalize">{user?.type}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
