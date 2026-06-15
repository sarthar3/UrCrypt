import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import type { RootState } from '../index';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const getAuthHeader = (state: RootState) => ({
  headers: { Authorization: `Bearer ${state.auth.token}` },
});

interface Order {
  id: string;
  type: 'BUY' | 'SELL';
  orderType: 'MARKET' | 'LIMIT' | 'STOP_LOSS';
  coinId: string;
  coinSymbol: string;
  amount: number;
  price: number;
  total: number;
  status: 'PENDING' | 'FILLED' | 'CANCELLED' | 'PARTIAL';
  createdAt: string;
}

interface TradingState {
  orders: Order[];
  selectedPair: string;
  orderSide: 'BUY' | 'SELL';
  orderType: 'MARKET' | 'LIMIT';
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  lastOrderResult: Order | null;
}

const initialState: TradingState = {
  orders: [],
  selectedPair: 'bitcoin',
  orderSide: 'BUY',
  orderType: 'MARKET',
  isLoading: false,
  isSubmitting: false,
  error: null,
  lastOrderResult: null,
};

export const placeOrder = createAsyncThunk(
  'trading/placeOrder',
  async (
    data: {
      coinId: string;
      coinSymbol: string;
      type: 'BUY' | 'SELL';
      orderType: 'MARKET' | 'LIMIT';
      amount: number;
      price: number;
      walletId: string;
    },
    { rejectWithValue, getState }
  ) => {
    try {
      const state = getState() as RootState;
      const response = await axios.post(
        `${API_URL}/trading/place`,
        data,
        getAuthHeader(state)
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Order failed');
    }
  }
);

export const fetchTradeHistory = createAsyncThunk(
  'trading/fetchHistory',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const response = await axios.get(
        `${API_URL}/trading/history`,
        getAuthHeader(state)
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch trade history');
    }
  }
);

const tradingSlice = createSlice({
  name: 'trading',
  initialState,
  reducers: {
    setSelectedPair: (state, action) => {
      state.selectedPair = action.payload;
    },
    setOrderSide: (state, action) => {
      state.orderSide = action.payload;
    },
    setOrderType: (state, action) => {
      state.orderType = action.payload;
    },
    clearLastOrder: (state) => {
      state.lastOrderResult = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
        state.lastOrderResult = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.isSubmitting = false;
        state.orders.unshift(action.payload);
        state.lastOrderResult = action.payload;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload as string;
      });

    builder.addCase(fetchTradeHistory.fulfilled, (state, action) => {
      if (action.payload.length > 0) {
        state.orders = action.payload;
      }
    });
  },
});

export const { setSelectedPair, setOrderSide, setOrderType, clearLastOrder, clearError } =
  tradingSlice.actions;
export default tradingSlice.reducer;
