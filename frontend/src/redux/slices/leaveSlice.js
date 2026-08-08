import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosClient from '../../api/axiosClient';

export const applyLeave = createAsyncThunk('leaves/apply', async (leaveData, thunkAPI) => {
  try {
    const response = await axiosClient.post('/leave', leaveData);
    return response.data.leave;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

export const fetchLeaves = createAsyncThunk('leaves/fetchAll', async (filters = {}, thunkAPI) => {
  try {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== '') {
        params.append(key, filters[key]);
      }
    });
    const response = await axiosClient.get(`/leave?${params.toString()}`);
    return response;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

export const fetchLeaveById = createAsyncThunk('leaves/fetchById', async (id, thunkAPI) => {
  try {
    const response = await axiosClient.get(`/leave/${id}`);
    return response.data.leave;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

export const updateLeaveStatus = createAsyncThunk('leaves/updateStatus', async ({ id, status, managerRemark }, thunkAPI) => {
  try {
    const response = await axiosClient.put(`/leave/${id}/status`, { status, managerRemark });
    return response.data.leave;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

export const fetchHistory = createAsyncThunk('leaves/fetchHistory', async (employeeId, thunkAPI) => {
  try {
    const response = await axiosClient.get(`/leave/history/${employeeId}`);
    return response.data.leaves;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

const leaveSlice = createSlice({
  name: 'leaves',
  initialState: {
    leaves: [],
    history: [],
    currentLeave: null,
    loading: false,
    error: null,
    total: 0,
    pages: 1,
    currentPage: 1,
  },
  reducers: {
    clearLeaveError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(applyLeave.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(applyLeave.fulfilled, (state, action) => {
        state.loading = false;
        state.leaves.unshift(action.payload);
      })
      .addCase(applyLeave.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchLeaves.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLeaves.fulfilled, (state, action) => {
        state.loading = false;
        state.leaves = action.payload.data.leaves;
        state.total = action.payload.total;
        state.pages = action.payload.pages;
        state.currentPage = action.payload.currentPage;
      })
      .addCase(fetchLeaves.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchLeaveById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLeaveById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentLeave = action.payload;
      })
      .addCase(fetchLeaveById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateLeaveStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateLeaveStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.leaves.findIndex(l => l._id === action.payload._id);
        if (index !== -1) {
          state.leaves[index] = action.payload;
        }
        if (state.currentLeave && state.currentLeave._id === action.payload._id) {
          state.currentLeave = action.payload;
        }
      })
      .addCase(updateLeaveStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.history = action.payload;
      })
      .addCase(fetchHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearLeaveError } = leaveSlice.actions;
export default leaveSlice.reducer;
