import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosClient from '../../api/axiosClient';

export const fetchEmployees = createAsyncThunk('employees/fetchAll', async (_, thunkAPI) => {
  try {
    const response = await axiosClient.get('/employees');
    return response.data.employees;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

export const fetchEmployeeById = createAsyncThunk('employees/fetchById', async (id, thunkAPI) => {
  try {
    const response = await axiosClient.get(`/employee/${id}`);
    return response.data.employee;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

export const addEmployee = createAsyncThunk('employees/add', async (employeeData, thunkAPI) => {
  try {
    const response = await axiosClient.post('/employee', employeeData);
    return response.data.user;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

export const updateEmployee = createAsyncThunk('employees/update', async ({ id, employeeData }, thunkAPI) => {
  try {
    const response = await axiosClient.put(`/employee/${id}`, employeeData);
    return response.data.employee;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

export const deleteEmployee = createAsyncThunk('employees/delete', async (id, thunkAPI) => {
  try {
    await axiosClient.delete(`/employee/${id}`);
    return id;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

const employeeSlice = createSlice({
  name: 'employees',
  initialState: {
    employees: [],
    employeeDetail: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearEmployeeError: (state) => {
      state.error = null;
    },
    clearEmployeeDetail: (state) => {
      state.employeeDetail = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = action.payload;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchEmployeeById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeById.fulfilled, (state, action) => {
        state.loading = false;
        state.employeeDetail = action.payload;
      })
      .addCase(fetchEmployeeById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addEmployee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addEmployee.fulfilled, (state, action) => {
        state.loading = false;
        state.employees.unshift(action.payload);
      })
      .addCase(addEmployee.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateEmployee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateEmployee.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.employees.findIndex(e => e._id === action.payload._id);
        if (index !== -1) {
          state.employees[index] = action.payload;
        }
        if (state.employeeDetail && state.employeeDetail._id === action.payload._id) {
          state.employeeDetail = action.payload;
        }
      })
      .addCase(updateEmployee.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteEmployee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = state.employees.filter(e => e._id !== action.payload);
      })
      .addCase(deleteEmployee.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearEmployeeError, clearEmployeeDetail } = employeeSlice.actions;
export default employeeSlice.reducer;
