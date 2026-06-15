import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Card, TextField, InputAdornment, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow,
  Avatar, Chip, Skeleton, Button, Grid, LinearProgress,
  IconButton, Tooltip,
} from '@mui/material';
import { Search, TrendingUp, TrendingDown, Star, StarBorder } from '@mui/icons-material';
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip as RechartsTooltip,
} from 'recharts';
import { useNavigate } from 'react-router-dom';

import type { AppDispatch, RootState } from '../store';
import {
  fetchMarketPrices, fetchCoinChart, fetchGlobalStats,
  selectCoin, searchCoins, clearSearch, setChartDays,
} from '../store/slices/marketSlice';

const TIME_FRAMES = [
  { label: '1D', days: 1 },
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
  { label: '1Y', days: 365 },
];

const Sparkline = ({ data }: { data?: number[] }) => {
  if (!data || data.length < 2) return null;
  const isUp = data[data.length - 1] > data[0];
  const chartData = data.map((v, i) => ({ i, v }));

  return (
    <ResponsiveContainer width={80} height={32}>
      <AreaChart data={chartData} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
        <defs>
          <linearGradient id={`spark_${isUp ? 'up' : 'down'}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={isUp ? '#10b981' : '#ef4444'} stopOpacity={0.3} />
            <stop offset="95%" stopColor={isUp ? '#10b981' : '#ef4444'} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="v"
          stroke={isUp ? '#10b981' : '#ef4444'}
          strokeWidth={1.5}
          fill={`url(#spark_${isUp ? 'up' : 'down'})`}
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

const Market: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { coins, selectedCoin, chartData, isLoading, isChartLoading, searchResults, globalStats, chartDays } =
    useSelector((s: RootState) => s.market);

  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => {
    dispatch(fetchMarketPrices({ perPage: 100 }));
    dispatch(fetchGlobalStats());
  }, [dispatch]);

  useEffect(() => {
    if (selectedCoin) {
      dispatch(fetchCoinChart({ coinId: selectedCoin.id, days: chartDays }));
    }
  }, [selectedCoin?.id, chartDays, dispatch]);

  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
      if (query.trim().length > 1) {
        dispatch(searchCoins(query.trim()));
      } else {
        dispatch(clearSearch());
      }
    },
    [dispatch]
  );

  const handleCoinClick = (coin: any) => {
    dispatch(selectCoin(coin));
  };

  const toggleFavorite = (coinId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(coinId)) next.delete(coinId);
      else next.add(coinId);
      return next;
    });
  };

  const displayCoins = searchQuery.trim().length > 1 ? searchResults : coins;

  const formatPrice = (p: number) =>
    p < 1 ? `$${p.toFixed(6)}` : `$${p.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

  const formatBigNum = (n: number) => {
    if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
    if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
    if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
    return `$${n.toLocaleString()}`;
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 800, letterSpacing: '-0.5px' }}>
          Market
        </Typography>
        <Typography variant="body2" sx={{ color: '#64748b', mt: 0.5 }}>
          Live cryptocurrency prices and market data
        </Typography>
      </Box>

      {/* Global Stats */}
      {globalStats && (
        <Grid container spacing={2} sx={{ mb: 4 }}>
          {[
            { label: 'Market Cap', value: formatBigNum(globalStats.total_market_cap?.usd ?? 0) },
            { label: '24h Volume', value: formatBigNum(globalStats.total_volume?.usd ?? 0) },
            { label: 'BTC Dominance', value: `${(globalStats.market_cap_percentage?.btc ?? 0).toFixed(1)}%` },
            { label: 'Active Coins', value: (globalStats.active_cryptocurrencies ?? 0).toLocaleString() },
          ].map((stat) => (
            <Grid item xs={6} md={3} key={stat.label}>
              <Card
                sx={{
                  borderRadius: 2,
                  p: 2,
                  textAlign: 'center',
                }}
              >
                <Typography variant="caption" sx={{ color: '#64748b', textTransform: 'uppercase', letterSpacing: 1 }}>
                  {stat.label}
                </Typography>
                <Typography variant="h6" sx={{ color: '#0f172a', fontWeight: 700 }}>
                  {stat.value}
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Grid container spacing={3}>
        {/* Coin Table */}
        <Grid item xs={12} lg={selectedCoin ? 7 : 12}>
          <Card
            sx={{
              borderRadius: 3,
            }}
          >
            {/* Search */}
            <Box sx={{ p: 2.5, borderBottom: '1px solid #e2e8f0' }}>
              <TextField
                fullWidth
                placeholder="Search coins..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ color: '#64748b', fontSize: 18 }} />
                    </InputAdornment>
                  ),
                  sx: { color: '#0f172a', background: '#f8fafc', borderRadius: 2 },
                }}
              />
            </Box>

            <TableContainer sx={{ maxHeight: 600, overflow: 'auto' }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    {['#', 'Name', 'Price', '24h %', 'Market Cap', '7D Chart', ''].map((h) => (
                      <TableCell
                        key={h}
                        sx={{
                          background: '#f8fafc',
                          color: '#64748b',
                          fontWeight: 600,
                          fontSize: 11,
                          textTransform: 'uppercase',
                          letterSpacing: 0.5,
                          borderBottom: '1px solid #e2e8f0',
                          py: 1.5,
                        }}
                      >
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {isLoading && displayCoins.length === 0
                    ? Array.from({ length: 10 }).map((_, i) => (
                        <TableRow key={i}>
                          {Array.from({ length: 7 }).map((_, j) => (
                            <TableCell key={j} sx={{ border: 'none', py: 1 }}>
                              <Skeleton variant="rounded" height={20} />
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    : displayCoins.map((coin: any, idx: number) => {
                        const isUp = (coin.price_change_percentage_24h ?? 0) >= 0;
                        const active = selectedCoin?.id === coin.id;
                        return (
                          <TableRow
                            key={coin.id}
                            onClick={() => handleCoinClick(coin)}
                            sx={{
                              cursor: 'pointer',
                              background: active ? 'rgba(164, 224, 21, 0.15)' : 'transparent',
                              '&:hover': { background: 'rgba(164, 224, 21, 0.08)' },
                              transition: 'background 0.15s',
                            }}
                          >
                            <TableCell sx={{ borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: 12, py: 1.5, width: 40 }}>
                              {coin.market_cap_rank ?? idx + 1}
                            </TableCell>
                            <TableCell sx={{ borderBottom: '1px solid #e2e8f0', py: 1.5 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Avatar src={coin.image ?? coin.thumb} sx={{ width: 28, height: 28 }} />
                                <Box>
                                  <Typography variant="body2" sx={{ color: '#0f172a', fontWeight: 600, lineHeight: 1.2 }}>
                                    {coin.name}
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                                    {(coin.symbol ?? '').toUpperCase()}
                                  </Typography>
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell sx={{ borderBottom: '1px solid #e2e8f0', color: '#0f172a', fontWeight: 600, py: 1.5 }}>
                              {coin.current_price != null ? formatPrice(coin.current_price) : '—'}
                            </TableCell>
                            <TableCell sx={{ borderBottom: '1px solid #e2e8f0', py: 1.5 }}>
                              {coin.price_change_percentage_24h != null ? (
                                <Chip
                                  label={`${isUp ? '+' : ''}${coin.price_change_percentage_24h.toFixed(2)}%`}
                                  size="small"
                                  sx={{
                                    background: isUp ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                                    color: isUp ? '#10b981' : '#ef4444',
                                    border: `1px solid ${isUp ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
                                    fontWeight: 700,
                                    fontSize: 11,
                                    height: 22,
                                  }}
                                />
                              ) : '—'}
                            </TableCell>
                            <TableCell sx={{ borderBottom: '1px solid #e2e8f0', color: '#64748b', py: 1.5 }}>
                              {coin.market_cap != null ? formatBigNum(coin.market_cap) : '—'}
                            </TableCell>
                            <TableCell sx={{ borderBottom: '1px solid #e2e8f0', py: 1.5 }}>
                              <Sparkline data={coin.sparkline_in_7d?.price} />
                            </TableCell>
                            <TableCell sx={{ borderBottom: '1px solid #e2e8f0', py: 1.5 }}>
                              <Tooltip title={favorites.has(coin.id) ? 'Remove favorite' : 'Add favorite'}>
                                <IconButton size="small" onClick={(e) => toggleFavorite(coin.id, e)} sx={{ color: favorites.has(coin.id) ? '#f59e0b' : '#cbd5e1' }}>
                                  {favorites.has(coin.id) ? <Star fontSize="small" /> : <StarBorder fontSize="small" />}
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>

        {/* Coin Detail Panel */}
        {selectedCoin && (
          <Grid item xs={12} lg={5}>
            <Card
              sx={{
                borderRadius: 3,
                position: 'sticky',
                top: 80,
              }}
            >
              <Box sx={{ p: 3 }}>
                {/* Coin header */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <Avatar src={selectedCoin.image} sx={{ width: 48, height: 48 }} />
                  <Box>
                    <Typography variant="h6" sx={{ color: '#0f172a', fontWeight: 700 }}>
                      {selectedCoin.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#64748b' }}>
                      {selectedCoin.symbol?.toUpperCase()} · Rank #{selectedCoin.market_cap_rank}
                    </Typography>
                  </Box>
                </Box>

                {/* Price */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 800 }}>
                    {formatPrice(selectedCoin.current_price)}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                    {selectedCoin.price_change_percentage_24h >= 0 ? (
                      <TrendingUp sx={{ color: '#10b981', fontSize: 18 }} />
                    ) : (
                      <TrendingDown sx={{ color: '#ef4444', fontSize: 18 }} />
                    )}
                    <Typography
                      variant="body2"
                      sx={{
                        color: selectedCoin.price_change_percentage_24h >= 0 ? '#10b981' : '#ef4444',
                        fontWeight: 600,
                      }}
                    >
                      {selectedCoin.price_change_percentage_24h >= 0 ? '+' : ''}
                      {selectedCoin.price_change_percentage_24h?.toFixed(2)}% (24h)
                    </Typography>
                  </Box>
                </Box>

                {/* Time frame selector */}
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  {TIME_FRAMES.map((tf) => (
                    <Button
                      key={tf.days}
                      size="small"
                      onClick={() => dispatch(setChartDays(tf.days))}
                      sx={{
                        minWidth: 0,
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 1.5,
                        textTransform: 'none',
                        fontSize: 12,
                        fontWeight: 600,
                        background: chartDays === tf.days ? 'rgba(164, 224, 21, 0.25)' : 'transparent',
                        color: chartDays === tf.days ? '#84cc16' : '#64748b',
                        border: chartDays === tf.days ? '1px solid rgba(164, 224, 21, 0.4)' : '1px solid transparent',
                        '&:hover': { background: 'rgba(164, 224, 21, 0.1)' },
                      }}
                    >
                      {tf.label}
                    </Button>
                  ))}
                </Box>

                {/* Chart */}
                <Box sx={{ height: 200, mb: 3 }}>
                  {isChartLoading ? (
                    <LinearProgress sx={{ mt: 10, borderRadius: 1 }} />
                  ) : chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="coinChart" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#A4E015" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#A4E015" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="timestamp" hide />
                        <YAxis domain={['auto', 'auto']} hide />
                        <RechartsTooltip
                          contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, color: '#0f172a', fontSize: 12 }}
                          formatter={(v: number) => [formatPrice(v), 'Price']}
                          labelFormatter={(t) => new Date(t).toLocaleDateString()}
                        />
                        <Area type="monotone" dataKey="price" stroke="#84cc16" strokeWidth={2} fill="url(#coinChart)" dot={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : null}
                </Box>

                {/* Stats */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                  {[
                    { label: 'Market Cap', value: formatBigNum(selectedCoin.market_cap) },
                    { label: '24h Volume', value: formatBigNum(selectedCoin.total_volume) },
                    { label: '24h High', value: formatPrice(selectedCoin.high_24h) },
                    { label: '24h Low', value: formatPrice(selectedCoin.low_24h) },
                  ].map((s) => (
                    <Box key={s.label} sx={{ background: '#f8fafc', borderRadius: 2, p: 1.5, border: '1px solid #e2e8f0' }}>
                      <Typography variant="caption" sx={{ color: '#64748b' }}>
                        {s.label}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#0f172a', fontWeight: 600 }}>
                        {s.value}
                      </Typography>
                    </Box>
                  ))}
                </Box>

                {/* Trade Button */}
                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => navigate('/trading')}
                  sx={{
                    mt: 3,
                    background: 'linear-gradient(135deg, #A4E015, #84cc16)',
                    color: '#0f172a',
                    textTransform: 'none',
                    borderRadius: 2,
                    py: 1.2,
                    fontWeight: 600,
                    boxShadow: '0 4px 15px rgba(164, 224, 21, 0.2)',
                  }}
                >
                  Trade {selectedCoin.symbol?.toUpperCase()}
                </Button>
              </Box>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default Market;
