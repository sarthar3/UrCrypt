import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

interface CoinPrice {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  price_change_percentage_1h_in_currency: number;
  price_change_percentage_7d_in_currency: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  sparkline_in_7d: { price: number[] };
  circulating_supply: number;
}

interface ChartDataPoint {
  timestamp: number;
  price: number;
}

interface MarketState {
  coins: CoinPrice[];
  selectedCoin: CoinPrice | null;
  chartData: ChartDataPoint[];
  trending: any[];
  searchResults: any[];
  globalStats: any | null;
  isLoading: boolean;
  isChartLoading: boolean;
  error: string | null;
  chartDays: number;
}

const initialState: MarketState = {
  coins: [],
  selectedCoin: null,
  chartData: [],
  trending: [],
  searchResults: [],
  globalStats: null,
  isLoading: false,
  isChartLoading: false,
  error: null,
  chartDays: 7,
};

export const fetchMarketPrices = createAsyncThunk(
  'market/fetchPrices',
  async (
    params: { page?: number; perPage?: number; order?: string } = {},
    { rejectWithValue }
  ) => {
    try {
      const { page = 1, perPage = 50, order = 'market_cap_desc' } = params;
      const response = await axios.get(`${API_URL}/market/prices`, {
        params: { page, per_page: perPage, order },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch market data');
    }
  }
);

export const fetchCoinChart = createAsyncThunk(
  'market/fetchChart',
  async ({ coinId, days }: { coinId: string; days: number }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/market/coins/${coinId}/chart`, {
        params: { days },
      });
      return { data: response.data, days };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch chart data');
    }
  }
);

export const fetchTrending = createAsyncThunk(
  'market/fetchTrending',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/market/trending`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch trending');
    }
  }
);

export const searchCoins = createAsyncThunk(
  'market/search',
  async (query: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/market/search`, {
        params: { q: query },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Search failed');
    }
  }
);

export const fetchGlobalStats = createAsyncThunk(
  'market/fetchGlobalStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/market/global`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch global stats');
    }
  }
);

const marketSlice = createSlice({
  name: 'market',
  initialState,
  reducers: {
    selectCoin: (state, action) => {
      state.selectedCoin = action.payload;
      state.chartData = [];
    },
    clearSearch: (state) => {
      state.searchResults = [];
    },
    clearError: (state) => {
      state.error = null;
    },
    setChartDays: (state, action) => {
      state.chartDays = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMarketPrices.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMarketPrices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.coins = action.payload;
        if (!state.selectedCoin && action.payload.length > 0) {
          state.selectedCoin = action.payload[0];
        }
      })
      .addCase(fetchMarketPrices.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(fetchCoinChart.pending, (state) => {
        state.isChartLoading = true;
      })
      .addCase(fetchCoinChart.fulfilled, (state, action) => {
        state.isChartLoading = false;
        state.chartData = action.payload.data.prices;
        state.chartDays = action.payload.days;
      })
      .addCase(fetchCoinChart.rejected, (state) => {
        state.isChartLoading = false;
      });

    builder.addCase(fetchTrending.fulfilled, (state, action) => {
      state.trending = action.payload;
    });

    builder.addCase(searchCoins.fulfilled, (state, action) => {
      state.searchResults = action.payload;
    });

    builder.addCase(fetchGlobalStats.fulfilled, (state, action) => {
      state.globalStats = action.payload;
    });
  },
});

export const { selectCoin, clearSearch, clearError, setChartDays } = marketSlice.actions;
export default marketSlice.reducer;
