import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEmployees, addEmployee, updateEmployee, deleteEmployee } from '../redux/slices/employeeSlice';
import { TableSkeleton } from '../components/LoadingSkeleton';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  HiOutlineUserAdd,
  HiOutlineSearch,
  HiOutlineTrash,
  HiOutlinePencilAlt,
  HiOutlineClipboardList,
  HiOutlineX,
  HiOutlineBadgeCheck,
  HiOutlineUsers
} from 'react-icons/hi';

const EmployeeManagement = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { employees, loading } = useSelector((state) => state.employees);

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formDept, setFormDept] = useState('');
  const [formDesig, setFormDesig] = useState('');

  useEffect(() => {
    dispatch(fetchEmployees());
  }, [dispatch]);

  const openAddModal = () => {
    setEditingEmployee(null);
    setFormName('');
    setFormEmail('');
    setFormDept('');
    setFormDesig('');
    setIsModalOpen(true);
  };

  const openEditModal = (emp) => {
    setEditingEmployee(emp);
    setFormName(emp.name);
    setFormEmail(emp.email);
    setFormDept(emp.department || '');
    setFormDesig(emp.designation || '');
    setIsModalOpen(true);
  };

  const handleModalSubmit = (e) => {
    e.preventDefault();
    if (!formName || !formEmail) {
      toast.error('Name and Email are required');
      return;
    }

    if (editingEmployee) {
      // Update
      dispatch(updateEmployee({
        id: editingEmployee._id,
        employeeData: {
          name: formName,
          email: formEmail,
          department: formDept,
          designation: formDesig
        }
      }))
        .unwrap()
        .then(() => {
          toast.success('Employee updated successfully!');
          setIsModalOpen(false);
        })
        .catch((err) => toast.error(err || 'Failed to update employee'));
    } else {
      // Create
      dispatch(addEmployee({
        name: formName,
        email: formEmail,
        department: formDept,
        designation: formDesig
      }))
        .unwrap()
        .then(() => {
          toast.success('Employee registered and welcome email triggered!');
          setIsModalOpen(false);
        })
        .catch((err) => toast.error(err || 'Failed to register employee'));
    }
  };

  const handleToggleActive = (emp) => {
    dispatch(updateEmployee({
      id: emp._id,
      employeeData: { isActive: !emp.isActive }
    }))
      .unwrap()
      .then(() => {
        toast.success(`Account ${!emp.isActive ? 'activated' : 'deactivated'} successfully!`);
      })
      .catch(() => toast.error('Status change failed'));
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this employee? (Soft delete will preserve history)')) {
      dispatch(deleteEmployee(id))
        .unwrap()
        .then(() => {
          toast.success('Employee deleted successfully!');
        })
        .catch(() => toast.error('Failed to delete employee'));
    }
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (emp.department && emp.department.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getInitials = (name) => {
    if (!name) return '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const serverUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Employee Directory</h1>
          <p className="text-sm text-slate-400 mt-1">Manage company staff accounts, activate or disable profiles, and review history logs.</p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center px-4 py-2.5 rounded-xl text-white text-sm font-semibold bg-brand-600 hover:bg-brand-700 transition-colors shadow-sm"
        >
          <HiOutlineUserAdd className="h-4 w-4 mr-2" />
          Add New Employee
        </button>
      </div>

      {/* Search Input */}
      <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-soft">
        <div className="relative">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Search employees by name, email, department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
          />
        </div>
      </div>

      {/* Directory Table */}
      {loading ? (
        <TableSkeleton rows={6} />
      ) : filteredEmployees.length === 0 ? (
        <div className="bg-white border border-slate-100 p-12 rounded-2xl shadow-soft text-center max-w-md mx-auto space-y-4">
          <div className="h-16 w-16 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <HiOutlineUsers className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">No employees found</h3>
            <p className="text-sm text-slate-400 mt-1">Try refining your search query or add a new staff member above.</p>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Employee</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Department</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Designation</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredEmployees.map((emp) => {
                  const avatar = emp.profileImage ? `${serverUrl}${emp.profileImage}` : '';
                  return (
                    <tr key={emp._id} className="hover:bg-slate-50/50 transition-colors text-sm">
                      <td className="px-6 py-4 flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-xl border border-slate-100 flex items-center justify-center bg-brand-50 text-brand-600 font-bold text-xs overflow-hidden flex-shrink-0">
                          {avatar ? <img src={avatar} alt={emp.name} className="h-full w-full object-cover" /> : getInitials(emp.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 truncate">{emp.name}</p>
                          <p className="text-xs text-slate-400 truncate">{emp.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{emp.department || '-'}</td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{emp.designation || '-'}</td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleToggleActive(emp)}
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors ${
                            emp.isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/50 hover:bg-emerald-100'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full mr-1.5 ${emp.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                          {emp.isActive ? 'Active' : 'Disabled'}
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => openEditModal(emp)}
                            title="Edit Info"
                            className="p-2 text-slate-400 hover:text-brand-600 hover:bg-slate-50 rounded-xl transition-all"
                          >
                            <HiOutlinePencilAlt className="h-4.5 w-4.5" />
                          </button>
                          <button
                            onClick={() => navigate(`/employee/history/${emp._id}`)}
                            title="Leave History"
                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-xl transition-all"
                          >
                            <HiOutlineClipboardList className="h-4.5 w-4.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(emp._id)}
                            title="Soft Delete"
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-slate-50 rounded-xl transition-all"
                          >
                            <HiOutlineTrash className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sliding Dialog Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-slate-900"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-premium max-w-md w-full overflow-hidden z-10 glass"
            >
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-sm font-bold text-slate-800">
                  {editingEmployee ? 'Edit Employee Details' : 'Register New Employee'}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                >
                  <HiOutlineX className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleModalSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Employee Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="john@company.com"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Department
                  </label>
                  <input
                    type="text"
                    value={formDept}
                    onChange={(e) => setFormDept(e.target.value)}
                    placeholder="Engineering / Sales / Support"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={formDesig}
                    onChange={(e) => setFormDesig(e.target.value)}
                    placeholder="Software Engineer"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                </div>

                {!editingEmployee && (
                  <div className="bg-brand-50 border border-brand-100 rounded-xl p-3 flex items-start space-x-2 text-brand-700 text-xs">
                    <HiOutlineBadgeCheck className="h-4.5 w-4.5 mt-0.5 flex-shrink-0" />
                    <p>
                      <strong>Default password:</strong> 1234 will be assigned. An email with login URLs and credentials will be sent immediately.
                    </p>
                  </div>
                )}

                <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-500 text-xs font-semibold hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-white text-xs font-semibold bg-brand-600 hover:bg-brand-700 transition-colors shadow-sm"
                  >
                    {editingEmployee ? 'Update Details' : 'Register Employee'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EmployeeManagement;
