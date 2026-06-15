import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import type { RootState } from '../index';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

interface Wallet {
  id: string;
  name: string;
  address: string;
  blockchain: 'ETHEREUM' | 'POLYGON' | 'BSC' | 'ARBITRUM' | 'BASE';
  balance: string;
  createdAt: string;
}

interface Transaction {
  id: string;
  hash: string;
  from: string;
  to: string;
  value: string;
  timestamp: string;
  status: 'PENDING' | 'CONFIRMED' | 'FAILED';
  fee: string;
}

interface WalletState {
  wallets: Wallet[];
  selectedWallet: Wallet | null;
  transactions: Transaction[];
  balance: {
    total: string;
    available: string;
    pending: string;
  };
  isLoading: boolean;
  error: string | null;
}

const initialState: WalletState = {
  wallets: [],
  selectedWallet: null,
  transactions: [],
  balance: {
    total: '0',
    available: '0',
    pending: '0',
  },
  isLoading: false,
  error: null,
};

const getAuthHeader = (state: RootState) => ({
  headers: { Authorization: `Bearer ${state.auth.token}` },
});

// Create wallet
export const createWallet = createAsyncThunk(
  'wallet/create',
  async (data: { name: string; blockchain: string; password: string }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const response = await axios.post(`${API_URL}/wallets/create`, data, getAuthHeader(state));
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create wallet');
    }
  }
);

// Import wallet
export const importWallet = createAsyncThunk(
  'wallet/import',
  async (data: { name: string; blockchain: string; mnemonic?: string; privateKey?: string; password: string }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const response = await axios.post(`${API_URL}/wallets/import`, data, getAuthHeader(state));
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to import wallet');
    }
  }
);

// Get all wallets
export const getWallets = createAsyncThunk(
  'wallet/getAll',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const response = await axios.get(`${API_URL}/wallets`, getAuthHeader(state));
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get wallets');
    }
  }
);

// Get wallet by ID
export const getWalletById = createAsyncThunk(
  'wallet/getById',
  async (walletId: string, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const response = await axios.get(`${API_URL}/wallets/${walletId}`, getAuthHeader(state));
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get wallet');
    }
  }
);

// Get wallet balance
export const getWalletBalance = createAsyncThunk(
  'wallet/getBalance',
  async (walletId: string, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const response = await axios.get(`${API_URL}/wallets/${walletId}/balance`, getAuthHeader(state));
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get balance');
    }
  }
);

// Get transactions
export const getTransactions = createAsyncThunk(
  'wallet/getTransactions',
  async ({ walletId, limit, offset }: { walletId: string; limit?: number; offset?: number }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const response = await axios.get(`${API_URL}/wallets/${walletId}/transactions`, {
        ...getAuthHeader(state),
        params: { limit, offset },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get transactions');
    }
  }
);

// Send transaction
export const sendTransaction = createAsyncThunk(
  'wallet/send',
  async (data: { walletId: string; to: string; amount: number; password: string; gasPrice?: number }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const { walletId, ...sendData } = data;
      const response = await axios.post(`${API_URL}/wallets/${walletId}/send`, sendData, getAuthHeader(state));
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to send transaction');
    }
  }
);

// Delete wallet
export const deleteWallet = createAsyncThunk(
  'wallet/delete',
  async ({ walletId, password }: { walletId: string; password: string }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      await axios.delete(`${API_URL}/wallets/${walletId}`, {
        ...getAuthHeader(state),
        data: { password },
      });
      return walletId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete wallet');
    }
  }
);

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    selectWallet: (state, action) => {
      state.selectedWallet = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearWallets: (state) => {
      state.wallets = [];
      state.selectedWallet = null;
      state.transactions = [];
      state.balance = {
        total: '0',
        available: '0',
        pending: '0',
      };
    },
  },
  extraReducers: (builder) => {
    // Create wallet
    builder
      .addCase(createWallet.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createWallet.fulfilled, (state, action) => {
        state.isLoading = false;
        state.wallets.push(action.payload);
      })
      .addCase(createWallet.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Import wallet
    builder
      .addCase(importWallet.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(importWallet.fulfilled, (state, action) => {
        state.isLoading = false;
        state.wallets.push(action.payload);
      })
      .addCase(importWallet.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get wallets
    builder
      .addCase(getWallets.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getWallets.fulfilled, (state, action) => {
        state.isLoading = false;
        state.wallets = action.payload;
        if (action.payload.length > 0 && !state.selectedWallet) {
          state.selectedWallet = action.payload[0];
        }
      })
      .addCase(getWallets.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get wallet by ID
    builder
      .addCase(getWalletById.fulfilled, (state, action) => {
        const index = state.wallets.findIndex(w => w.id === action.payload.id);
        if (index !== -1) {
          state.wallets[index] = action.payload;
        }
        if (state.selectedWallet?.id === action.payload.id) {
          state.selectedWallet = action.payload;
        }
      });

    // Get balance
    builder
      .addCase(getWalletBalance.fulfilled, (state, action) => {
        state.balance = action.payload;
      });

    // Get transactions
    builder
      .addCase(getTransactions.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getTransactions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.transactions = action.payload.transactions;
      })
      .addCase(getTransactions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Send transaction
    builder
      .addCase(sendTransaction.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendTransaction.fulfilled, (state, action) => {
        state.isLoading = false;
        state.transactions.unshift(action.payload);
      })
      .addCase(sendTransaction.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete wallet
    builder
      .addCase(deleteWallet.fulfilled, (state, action) => {
        state.wallets = state.wallets.filter(w => w.id !== action.payload);
        if (state.selectedWallet?.id === action.payload) {
          state.selectedWallet = state.wallets[0] || null;
        }
      });
  },
});

export const { selectWallet, clearError, clearWallets } = walletSlice.actions;
export default walletSlice.reducer;

// Made with Bob
