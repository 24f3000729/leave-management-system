import React from 'react';
import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../redux/slices/authSlice';
import {
  HiOutlineHome,
  HiOutlineCalendar,
  HiOutlineClipboardList,
  HiOutlineUsers,
  HiOutlineUserCircle,
  HiOutlineLogout,
  HiOutlineChartBar,
} from 'react-icons/hi';
import { motion } from 'framer-motion';

const Sidebar = ({ isCollapsed, setIsCollapsed, toggleMobileSidebar, mobile }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  const employeeLinks = [
    { name: 'Dashboard', path: '/', icon: HiOutlineHome },
    { name: 'Apply Leave', path: '/apply-leave', icon: HiOutlineCalendar },
    { name: 'My Leaves', path: '/my-leaves', icon: HiOutlineClipboardList },
    { name: 'Analytics', path: '/analytics', icon: HiOutlineChartBar },
    { name: 'Profile', path: '/profile', icon: HiOutlineUserCircle },
  ];

  const managerLinks = [
    { name: 'Dashboard', path: '/', icon: HiOutlineHome },
    { name: 'Leave Requests', path: '/leave-requests', icon: HiOutlineClipboardList },
    { name: 'Employees', path: '/employees', icon: HiOutlineUsers },
    { name: 'Profile', path: '/profile', icon: HiOutlineUserCircle },
  ];

  const links = user?.type === 'manager' ? managerLinks : employeeLinks;

  return (
    <motion.aside
      animate={{ width: mobile ? '100%' : (isCollapsed ? '80px' : '260px') }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className={`${mobile ? 'flex w-full h-full' : 'hidden lg:flex'} flex-col bg-white border-r border-slate-100 h-screen sticky top-0 overflow-y-auto`}
    >
      <div className="h-16 flex items-center px-6 border-b border-slate-100 justify-between">
        {!isCollapsed && (
          <span className="text-xl font-bold tracking-tight text-brand-600 bg-gradient-to-r from-brand-600 to-indigo-600 bg-clip-text text-transparent">
            LeaveEase
          </span>
        )}
        {isCollapsed && (
          <span className="text-xl font-bold text-brand-600 mx-auto">
            LE
          </span>
        )}
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            onClick={toggleMobileSidebar}
            className={({ isActive }) =>
              `flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-brand-50 text-brand-600 border border-brand-100/50'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
              }`
            }
          >
            <link.icon className="h-5 w-5 flex-shrink-0" />
            {!isCollapsed && <span className="ml-3 truncate">{link.name}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-4 py-3 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-50/50 hover:text-rose-600 transition-all duration-200"
        >
          <HiOutlineLogout className="h-5 w-5 flex-shrink-0" />
          {!isCollapsed && <span className="ml-3">Logout</span>}
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
