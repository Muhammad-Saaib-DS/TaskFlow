import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../api/axiosInstance';
import { applyLocalChanges, saveCreatedTask, saveEdit, markAsDeleted } from '../../utils/localTasks';

export const updateTask = createAsyncThunk(
  'tasks/updateTask',
  async ({ id, todo, completed, isLocal }, { rejectWithValue }) => {
    try {
      if (!isLocal) {
        await axiosInstance.put(`/todos/${id}`, { todo, completed });
      }
      // For local tasks, just return the updated data directly - no real API call needed
      return { id, todo, completed };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update task.'
      );
    }
  }
);
export const deleteTask = createAsyncThunk(
  'tasks/deleteTask',
  async (task, { rejectWithValue }) => {
    try {
      // Only call the real API if this wasn't a task we created locally
      if (!task.isLocal) {
        await axiosInstance.delete(`/todos/${task.id}`);
      }
      return task.id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to delete task.'
      );
    }
  }
);
export const createTask = createAsyncThunk(
  'tasks/createTask',
  async ({ todo, completed }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post('/todos/add', {
        todo,
        completed,
        userId: 1, 
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to create task.'
      );
    }
  }
);


export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/todos?limit=20');
      return response.data.todos; // DummyJSON returns { todos: [...], total, skip, limit }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch tasks.'
      );
    }
  }
);

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: {
  items: [],
  status: 'idle',
  error: null,
  filters: {
    search: '',
    statusFilter: 'all',
    sortBy: 'default', // 'default' | 'alphabetical' | 'status'
  },
},
  reducers: {
    setSearch: (state, action) => {
      state.filters.search = action.payload;
    },
    setStatusFilter: (state, action) => {
      state.filters.statusFilter = action.payload;
    },
    setSortBy: (state, action) => {
  state.filters.sortBy = action.payload;
    },
    toggleTaskLocally: (state, action) => {
      const task = state.items.find((t) => t.id === action.payload);
      if (task) {
        task.completed = !task.completed;
      }
    },
    addTaskOptimistic: (state, action) => {
  
  state.items.unshift(action.payload);
    },
removeTaskOptimistic: (state, action) => {
  // Used to roll back if the real API call fails
  state.items = state.items.filter((t) => t.tempId !== action.payload);
    },
confirmOptimisticTask: (state, action) => {
  const { tempId, realTask } = action.payload;
  const index = state.items.findIndex((t) => t.tempId === tempId);
  if (index !== -1) {
    // Give it a guaranteed-unique local ID, and mark it as local
    state.items[index] = {
      ...realTask,
      id: tempId,        // use our own unique tempId as the real id from now on
      isLocal: true,      // flag so we know never to call the real API for this task
    };
  }
  saveCreatedTask({ ...realTask, id: tempId, isLocal: true });
},
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
          state.status = 'succeeded';
          state.items = applyLocalChanges(action.payload);
        })
    .addCase(fetchTasks.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        // Add the new task to the beginning of the list
        state.items.unshift(action.payload);
      })
      .addCase(createTask.rejected, (state, action) => {
        state.error = action.payload;
      })
      
    .addCase(updateTask.fulfilled, (state, action) => {
          const index = state.items.findIndex((t) => t.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = { ...state.items[index], ...action.payload };
        }
          saveEdit(action.payload.id, action.payload);
        })
    .addCase(deleteTask.fulfilled, (state, action) => {
          state.items = state.items.filter((t) => t.id !== action.payload);
          markAsDeleted(action.payload);
        })
      .addCase(deleteTask.rejected, (state, action) => {
        state.error = action.payload;
    });
  },
});

export const {
  setSearch,
  setStatusFilter,
  setSortBy,
  toggleTaskLocally,
  addTaskOptimistic,
  removeTaskOptimistic,
  confirmOptimisticTask,
} = tasksSlice.actions;
export default tasksSlice.reducer;