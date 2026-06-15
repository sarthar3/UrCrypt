import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Grid, Typography, Card, CardContent, Chip, Avatar, Skeleton, Button,
} from '@mui/material';
import {
  TrendingUp, TrendingDown, AccountBalanceWallet, ShowChart, SwapHoriz, ArrowForward,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip as RechartsTooltip,
} from 'recharts';

import type { AppDispatch, RootState } from '../store';
import { fetchMarketPrices } from '../store/slices/marketSlice';
import { getWallets } from '../store/slices/walletSlice';
import { computePortfolio } from '../store/slices/portfolioSlice';

// ─── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({
  title, value, subtitle, icon, color, trend,
}: {
  title: string; value: string; subtitle?: string;
  icon: React.ReactNode; color: string; trend?: number;
}) => (
  <Card
    sx={{
      borderRadius: 3,
      position: 'relative',
      overflow: 'hidden',
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 2,
        background: color,
      },
    }}
  >
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1 }}>
            {title}
          </Typography>
          <Typography variant="h5" sx={{ color: 'text.primary', fontWeight: 700, my: 0.5 }}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {subtitle}
            </Typography>
          )}
          {trend !== undefined && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
              {trend >= 0 ? (
                <TrendingUp sx={{ fontSize: 14, color: '#10b981' }} />
              ) : (
                <TrendingDown sx={{ fontSize: 14, color: '#ef4444' }} />
              )}
              <Typography
                variant="caption"
                sx={{ color: trend >= 0 ? '#10b981' : '#ef4444', fontWeight: 600 }}
              >
                {Math.abs(trend).toFixed(2)}%
              </Typography>
            </Box>
          )}
        </Box>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: '14px',
            background: `${color}20`,
            border: `1px solid ${color}40`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color,
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

// ─── Coin Row ───────────────────────────────────────────────────────────────────
const CoinRow = ({ coin, onClick }: { coin: any; onClick: () => void }) => {
  const isUp = coin.price_change_percentage_24h >= 0;
  return (
    <Box
      onClick={onClick}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        p: 1.5,
        borderRadius: 2,
        cursor: 'pointer',
        transition: 'background 0.2s',
        '&:hover': { background: 'rgba(164, 224, 21, 0.1)' },
      }}
    >
      <Avatar src={coin.image} sx={{ width: 36, height: 36 }} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }} noWrap>
          {coin.name}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {coin.symbol?.toUpperCase()}
        </Typography>
      </Box>
      <Box sx={{ textAlign: 'right' }}>
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
          ${coin.current_price?.toLocaleString(undefined, { maximumFractionDigits: 4 })}
        </Typography>
        <Typography
          variant="caption"
          sx={{ color: isUp ? '#10b981' : '#ef4444', fontWeight: 600 }}
        >
          {isUp ? '+' : ''}{coin.price_change_percentage_24h?.toFixed(2)}%
        </Typography>
      </Box>
    </Box>
  );
};

// ─── Main Component ─────────────────────────────────────────────────────────────
const Dashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { coins, isLoading: marketLoading } = useSelector((s: RootState) => s.market);
  const { wallets } = useSelector((s: RootState) => s.wallet);
  const { totalValue, totalPnl, totalPnlPercent, performanceData } = useSelector(
    (s: RootState) => s.portfolio
  );
  const { user } = useSelector((s: RootState) => s.auth);

  useEffect(() => {
    dispatch(fetchMarketPrices({ perPage: 20 }));
    dispatch(getWallets());
  }, [dispatch]);

  useEffect(() => {
    if (coins.length > 0) {
      dispatch(computePortfolio());
    }
  }, [coins, dispatch]);

  const topGainers = [...coins]
    .sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h)
    .slice(0, 5);

  const topLosers = [...coins]
    .sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h)
    .slice(0, 5);

  const totalWallets = wallets.length;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          sx={{ color: 'text.primary', fontWeight: 800, letterSpacing: '-0.5px' }}
        >
          Welcome back, {user?.username ?? 'Trader'} 👋
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
          Here's your portfolio overview for today
        </Typography>
      </Box>

      {/* Stat Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Portfolio Value"
            value={`$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            icon={<AccountBalanceWallet />}
            color="#84cc16"
            trend={totalPnlPercent}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Total P&L"
            value={`${totalPnl >= 0 ? '+' : ''}$${Math.abs(totalPnl).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            icon={<TrendingUp />}
            color={totalPnl >= 0 ? '#10b981' : '#ef4444'}
            trend={totalPnlPercent}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Connected Wallets"
            value={String(totalWallets)}
            subtitle="Across all blockchains"
            icon={<AccountBalanceWallet />}
            color="#f59e0b"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          {marketLoading ? (
            <Skeleton variant="rounded" height={130} sx={{ borderRadius: 3 }} />
          ) : (
            <StatCard
              title="Bitcoin Price"
              value={`$${coins[0]?.current_price?.toLocaleString() ?? '—'}`}
              icon={<ShowChart />}
              color="#65a30d"
              trend={coins[0]?.price_change_percentage_24h}
            />
          )}
        </Grid>
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Portfolio Chart */}
        <Grid item xs={12} lg={8}>
          <Card
            sx={{
              borderRadius: 3,
              p: 3,
              height: 320,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 700 }}>
                Portfolio Performance
              </Typography>
              <Button
                size="small"
                onClick={() => navigate('/portfolio')}
                endIcon={<ArrowForward />}
                sx={{ color: '#65a30d', textTransform: 'none', fontSize: 12, fontWeight: 700 }}
              >
                View All
              </Button>
            </Box>
            {performanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height="80%">
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#A4E015" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#A4E015" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <RechartsTooltip
                    contentStyle={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: 8,
                      color: '#0f172a',
                    }}
                    formatter={(v: number) => [`$${v.toFixed(2)}`, 'Value']}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#84cc16"
                    strokeWidth={2}
                    fill="url(#colorValue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80%' }}>
                <Box sx={{ textAlign: 'center' }}>
                  <SwapHoriz sx={{ fontSize: 48, color: 'rgba(99,102,241,0.4)', mb: 1 }} />
                  <Typography variant="body2" sx={{ color: 'rgba(148,163,184,0.5)' }}>
                    Make your first trade to see performance
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => navigate('/trading')}
                    sx={{ mt: 2, borderColor: '#A4E015', color: '#65a30d', textTransform: 'none', fontWeight: 700 }}
                  >
                    Start Trading
                  </Button>
                </Box>
              </Box>
            )}
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} lg={4}>
          <Card
            sx={{
              borderRadius: 3,
              p: 3,
              height: 320,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 700, mb: 3 }}>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1 }}>
              {[
                { label: 'Create Wallet', icon: <AccountBalanceWallet />, path: '/wallet', color: '#65a30d' },
                { label: 'View Market', icon: <ShowChart />, path: '/market', color: '#10b981' },
                { label: 'Trade Now', icon: <SwapHoriz />, path: '/trading', color: '#f59e0b' },
                { label: 'View Portfolio', icon: <TrendingUp />, path: '/portfolio', color: '#84cc16' },
              ].map((action) => (
                <Button
                  key={action.path}
                  onClick={() => navigate(action.path)}
                  startIcon={action.icon}
                  fullWidth
                  sx={{
                    justifyContent: 'flex-start',
                    background: `${action.color}10`,
                    border: `1px solid ${action.color}25`,
                    color: action.color,
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 600,
                    py: 1.2,
                    '&:hover': { background: `${action.color}20` },
                  }}
                >
                  {action.label}
                </Button>
              ))}
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Market Movers */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              borderRadius: 3,
              p: 3,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TrendingUp sx={{ color: '#10b981', fontSize: 20 }} />
                <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 700 }}>
                  Top Gainers
                </Typography>
              </Box>
              <Chip label="24h" size="small" sx={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)' }} />
            </Box>
            {marketLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} variant="rounded" height={52} sx={{ mb: 1, borderRadius: 2 }} />
                ))
              : topGainers.map((coin) => (
                  <CoinRow
                    key={coin.id}
                    coin={coin}
                    onClick={() => navigate('/market')}
                  />
                ))}
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card
            sx={{
              borderRadius: 3,
              p: 3,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TrendingDown sx={{ color: '#ef4444', fontSize: 20 }} />
                <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 700 }}>
                  Top Losers
                </Typography>
              </Box>
              <Chip label="24h" size="small" sx={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }} />
            </Box>
            {marketLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} variant="rounded" height={52} sx={{ mb: 1, borderRadius: 2 }} />
                ))
              : topLosers.map((coin) => (
                  <CoinRow
                    key={coin.id}
                    coin={coin}
                    onClick={() => navigate('/market')}
                  />
                ))}
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
