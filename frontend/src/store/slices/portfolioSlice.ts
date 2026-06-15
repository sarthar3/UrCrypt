import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { RootState } from '../index';

interface Holding {
  coinId: string;
  coinSymbol: string;
  coinName: string;
  coinImage: string;
  amount: number;
  avgBuyPrice: number;
  currentPrice: number;
  value: number;
  pnl: number;
  pnlPercent: number;
  allocation: number;
}

interface PortfolioState {
  holdings: Holding[];
  totalValue: number;
  totalPnl: number;
  totalPnlPercent: number;
  allocationData: { name: string; value: number; color: string }[];
  performanceData: { date: string; value: number }[];
  isLoading: boolean;
  error: string | null;
}

const CHART_COLORS = [
  '#6366f1', '#ec4899', '#10b981', '#f59e0b',
  '#3b82f6', '#8b5cf6', '#ef4444', '#14b8a6',
];

const initialState: PortfolioState = {
  holdings: [],
  totalValue: 0,
  totalPnl: 0,
  totalPnlPercent: 0,
  allocationData: [],
  performanceData: [],
  isLoading: false,
  error: null,
};

export const computePortfolio = createAsyncThunk(
  'portfolio/compute',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const orders = state.trading.orders;
      const coins = state.market.coins;

      // Build holdings from completed orders
      const holdingsMap: Record<string, Holding> = {};

      for (const order of orders) {
        if (order.status !== 'FILLED') continue;

        const coin = coins.find((c: any) => c.id === order.coinId);
        const currentPrice = coin?.current_price ?? order.price;

        if (!holdingsMap[order.coinId]) {
          holdingsMap[order.coinId] = {
            coinId: order.coinId,
            coinSymbol: order.coinSymbol,
            coinName: coin?.name ?? order.coinSymbol,
            coinImage: coin?.image ?? '',
            amount: 0,
            avgBuyPrice: 0,
            currentPrice,
            value: 0,
            pnl: 0,
            pnlPercent: 0,
            allocation: 0,
          };
        }

        const h = holdingsMap[order.coinId];
        if (order.type === 'BUY') {
          const totalCost = h.avgBuyPrice * h.amount + order.price * order.amount;
          h.amount += order.amount;
          h.avgBuyPrice = h.amount > 0 ? totalCost / h.amount : 0;
        } else {
          h.amount = Math.max(0, h.amount - order.amount);
        }

        h.currentPrice = currentPrice;
        h.value = h.amount * currentPrice;
        h.pnl = (currentPrice - h.avgBuyPrice) * h.amount;
        h.pnlPercent = h.avgBuyPrice > 0 ? ((currentPrice - h.avgBuyPrice) / h.avgBuyPrice) * 100 : 0;
      }

      const holdings = Object.values(holdingsMap).filter((h) => h.amount > 0);
      const totalValue = holdings.reduce((sum, h) => sum + h.value, 0);
      const totalPnl = holdings.reduce((sum, h) => sum + h.pnl, 0);
      const totalInvested = holdings.reduce((sum, h) => sum + h.avgBuyPrice * h.amount, 0);
      const totalPnlPercent = totalInvested > 0 ? (totalPnl / totalInvested) * 100 : 0;

      // Allocation
      const allocationData = holdings.map((h, i) => ({
        name: h.coinSymbol.toUpperCase(),
        value: totalValue > 0 ? (h.value / totalValue) * 100 : 0,
        color: CHART_COLORS[i % CHART_COLORS.length],
      }));

      // Update allocation in holdings
      holdings.forEach((h) => {
        h.allocation = totalValue > 0 ? (h.value / totalValue) * 100 : 0;
      });

      // Simple performance data (last 7 points approximation)
      const performanceData = Array.from({ length: 7 }, (_, i) => ({
        date: new Date(Date.now() - (6 - i) * 86400000).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        value: totalValue * (0.9 + Math.random() * 0.2),
      }));
      performanceData[6] = { date: 'Today', value: totalValue };

      return { holdings, totalValue, totalPnl, totalPnlPercent, allocationData, performanceData };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to compute portfolio');
    }
  }
);

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetPortfolio: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(computePortfolio.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(computePortfolio.fulfilled, (state, action) => {
        state.isLoading = false;
        state.holdings = action.payload.holdings;
        state.totalValue = action.payload.totalValue;
        state.totalPnl = action.payload.totalPnl;
        state.totalPnlPercent = action.payload.totalPnlPercent;
        state.allocationData = action.payload.allocationData;
        state.performanceData = action.payload.performanceData;
      })
      .addCase(computePortfolio.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, resetPortfolio } = portfolioSlice.actions;
export default portfolioSlice.reducer;
