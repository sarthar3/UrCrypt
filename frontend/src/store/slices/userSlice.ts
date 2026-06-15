import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import type { RootState } from '../index';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

interface UserProfile {
  id: string;
  email: string;
  username: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  date_of_birth?: string;
  country?: string;
  address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  kyc_status: 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'APPROVED' | 'REJECTED';
  email_verified: boolean;
  two_factor_enabled: boolean;
  created_at: string;
  kyc_doc_type?: string;
  kyc_doc_num?: string;
  kyc_file_front?: string;
  google_connected?: boolean;
  google_email?: string;
  bank_details?: {
    bankName: string;
    holderName: string;
    accountNumber: string;
    routingNumber: string;
  };
  card_details?: {
    cardholderName: string;
    cardNumber: string;
    expiryDate: string;
    cvv: string;
  };
  billing_address?: {
    street: string;
    apartment?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
}

interface Device {
  id: string;
  deviceName: string;
  deviceType: string;
  lastUsed: string;
  isCurrent: boolean;
}

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface UserState {
  profile: UserProfile | null;
  devices: Device[];
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: UserState = {
  profile: null,
  devices: [],
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
};

const getAuthHeader = (state: RootState) => ({
  headers: { Authorization: `Bearer ${state.auth.token}` },
});

// Get user profile
export const getUserProfile = createAsyncThunk(
  'user/getProfile',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const response = await axios.get(`${API_URL}/users/profile`, getAuthHeader(state));
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get profile');
    }
  }
);

// Update user profile
export const updateUserProfile = createAsyncThunk(
  'user/updateProfile',
  async (data: Partial<UserProfile>, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const response = await axios.put(`${API_URL}/users/profile`, data, getAuthHeader(state));
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update profile');
    }
  }
);

// Change password
export const changePassword = createAsyncThunk(
  'user/changePassword',
  async (data: { currentPassword: string; newPassword: string }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const response = await axios.post(`${API_URL}/users/change-password`, data, getAuthHeader(state));
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to change password');
    }
  }
);

// Get devices
export const getDevices = createAsyncThunk(
  'user/getDevices',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const response = await axios.get(`${API_URL}/users/devices`, getAuthHeader(state));
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get devices');
    }
  }
);

// Remove device
export const removeDevice = createAsyncThunk(
  'user/removeDevice',
  async (deviceId: string, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      await axios.delete(`${API_URL}/users/devices/${deviceId}`, getAuthHeader(state));
      return deviceId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to remove device');
    }
  }
);

// Get notifications
export const getNotifications = createAsyncThunk(
  'user/getNotifications',
  async (params: { limit?: number; offset?: number; unreadOnly?: boolean }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const response = await axios.get(`${API_URL}/users/notifications`, {
        ...getAuthHeader(state),
        params,
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get notifications');
    }
  }
);

// Mark notification as read
export const markNotificationAsRead = createAsyncThunk(
  'user/markNotificationAsRead',
  async (notificationId: string, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      await axios.put(`${API_URL}/users/notifications/${notificationId}/read`, {}, getAuthHeader(state));
      return notificationId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark notification as read');
    }
  }
);

// Mark all notifications as read
export const markAllNotificationsAsRead = createAsyncThunk(
  'user/markAllNotificationsAsRead',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      await axios.put(`${API_URL}/users/notifications/read-all`, {}, getAuthHeader(state));
      return true;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to mark all notifications as read');
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearProfile: (state) => {
      state.profile = null;
      state.devices = [];
      state.notifications = [];
      state.unreadCount = 0;
    },
  },
  extraReducers: (builder) => {
    // Get profile
    builder
      .addCase(getUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
      })
      .addCase(getUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update profile
    builder
      .addCase(updateUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Change password
    builder
      .addCase(changePassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get devices
    builder
      .addCase(getDevices.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getDevices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.devices = action.payload;
      })
      .addCase(getDevices.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Remove device
    builder
      .addCase(removeDevice.fulfilled, (state, action) => {
        state.devices = state.devices.filter(d => d.id !== action.payload);
      });

    // Get notifications
    builder
      .addCase(getNotifications.fulfilled, (state, action) => {
        state.notifications = action.payload.notifications;
        state.unreadCount = action.payload.notifications.filter((n: Notification) => !n.read).length;
      });

    // Mark notification as read
    builder
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const notification = state.notifications.find(n => n.id === action.payload);
        if (notification) {
          notification.read = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      });

    // Mark all as read
    builder
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.notifications.forEach(n => n.read = true);
        state.unreadCount = 0;
      });
  },
});

export const { clearError, clearProfile } = userSlice.actions;
export default userSlice.reducer;

// Made with Bob
