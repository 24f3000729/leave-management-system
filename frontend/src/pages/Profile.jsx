import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { changePassword, updateProfile, clearError } from '../redux/slices/authSlice';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { HiOutlineCamera, HiOutlineUserCircle, HiOutlineKey } from 'react-icons/hi';

const Profile = () => {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((state) => state.auth);

  const [avatarPreview, setAvatarPreview] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  // Forms
  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    reset: resetProfile,
    formState: { errors: profileErrors },
  } = useForm();

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm();

  // Populate user data
  useEffect(() => {
    if (user) {
      resetProfile({
        name: user.name,
        email: user.email,
        department: user.department,
        designation: user.designation,
      });

      const serverUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';
      if (user.profileImage) {
        setAvatarPreview(`${serverUrl}${user.profileImage}`);
      }
    }
  }, [user, resetProfile]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onProfileSubmit = (data) => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('email', data.email);
    if (selectedFile) {
      formData.append('profileImage', selectedFile);
    }

    dispatch(updateProfile({ id: user._id, formData }))
      .unwrap()
      .then(() => {
        toast.success('Profile updated successfully!');
        setSelectedFile(null);
      });
  };

  const onPasswordSubmit = (data) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    dispatch(changePassword({
      currentPassword: data.currentPassword,
      newPassword: data.newPassword,
    }))
      .unwrap()
      .then(() => {
        toast.success('Password updated successfully!');
        resetPassword({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
      });
  };

  const getInitials = (name) => {
    if (!name) return '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Account Settings</h1>
        <p className="text-sm text-slate-400 mt-1">Manage your public profile information, avatar, and security passwords.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Avatar Sidebar panel */}
        <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative group cursor-pointer">
            <div className="h-28 w-28 rounded-full border-2 border-brand-100 overflow-hidden flex items-center justify-center bg-brand-50 text-brand-600 text-3xl font-bold">
              {avatarPreview ? (
                <img src={avatarPreview} alt={user?.name} className="h-full w-full object-cover" />
              ) : (
                getInitials(user?.name)
              )}
            </div>
            <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
              <HiOutlineCamera className="h-8 w-8 text-white" />
              <input type="file" onChange={handleAvatarChange} accept="image/*" className="hidden" />
            </label>
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">{user?.name}</h3>
            <p className="text-xs text-slate-400 capitalize mt-0.5">{user?.type}</p>
          </div>
          {(user?.designation || user?.department) && (
            <div className="w-full pt-4 border-t border-slate-100 text-left space-y-2 text-xs text-slate-500">
              <p><strong>Department:</strong> {user.department || '-'}</p>
              <p><strong>Designation:</strong> {user.designation || '-'}</p>
            </div>
          )}
        </div>

        {/* Editing Forms panel */}
        <div className="lg:col-span-2 space-y-8">
          {/* General settings form */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft"
          >
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-6">
              <HiOutlineUserCircle className="h-5 w-5 text-brand-600" />
              <h3 className="text-sm font-bold text-slate-800">Profile Details</h3>
            </div>

            <form onSubmit={handleSubmitProfile(onProfileSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    {...registerProfile('name', { required: 'Name is required' })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                  {profileErrors.name && (
                    <p className="mt-1 text-xs text-rose-500">{profileErrors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    {...registerProfile('email', { required: 'Email is required' })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                  {profileErrors.email && (
                    <p className="mt-1 text-xs text-rose-500">{profileErrors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Department
                  </label>
                  <input
                    type="text"
                    disabled
                    {...registerProfile('department')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Designation
                  </label>
                  <input
                    type="text"
                    disabled
                    {...registerProfile('designation')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 rounded-xl text-white text-xs font-semibold bg-brand-600 hover:bg-brand-700 transition-colors shadow-sm"
                >
                  Save Profile Info
                </button>
              </div>
            </form>
          </motion.div>

          {/* Change password form */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white border border-slate-100 p-6 rounded-2xl shadow-soft"
          >
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-6">
              <HiOutlineKey className="h-5 w-5 text-brand-600" />
              <h3 className="text-sm font-bold text-slate-800">Security Password</h3>
            </div>

            <form onSubmit={handleSubmitPassword(onPasswordSubmit)} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  {...registerPassword('currentPassword', { required: 'Current password is required' })}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                />
                {passwordErrors.currentPassword && (
                  <p className="mt-1 text-xs text-rose-500">{passwordErrors.currentPassword.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    {...registerPassword('newPassword', {
                      required: 'New password is required',
                      minLength: { value: 4, message: 'Password must be at least 4 characters' }
                    })}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                  {passwordErrors.newPassword && (
                    <p className="mt-1 text-xs text-rose-500">{passwordErrors.newPassword.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    {...registerPassword('confirmPassword', { required: 'Please confirm your new password' })}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                  {passwordErrors.confirmPassword && (
                    <p className="mt-1 text-xs text-rose-500">{passwordErrors.confirmPassword.message}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 rounded-xl text-white text-xs font-semibold bg-brand-600 hover:bg-brand-700 transition-colors shadow-sm"
                >
                  Update Password
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
