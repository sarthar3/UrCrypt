import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Card, Grid, Avatar,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
} from '@mui/material';
import {
  TrendingUp, TrendingDown, PieChart as PieIcon,
} from '@mui/icons-material';
import {
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis,
} from 'recharts';

import type { AppDispatch, RootState } from '../store';
import { computePortfolio } from '../store/slices/portfolioSlice';
import { fetchMarketPrices } from '../store/slices/marketSlice';

// ─── Custom Pie Label ─────────────────────────────────────────────────────────
const CustomPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }: any) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
      {`${name} ${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// ─── Portfolio Page ────────────────────────────────────────────────────────────
const Portfolio: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { holdings, totalValue, totalPnl, totalPnlPercent, allocationData, performanceData } =
    useSelector((s: RootState) => s.portfolio);
  const { coins } = useSelector((s: RootState) => s.market);

  useEffect(() => {
    dispatch(fetchMarketPrices({ perPage: 100 }));
  }, [dispatch]);

  useEffect(() => {
    if (coins.length > 0) dispatch(computePortfolio());
  }, [coins, dispatch]);

  const formatMoney = (v: number) =>
    `$${Math.abs(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 800, letterSpacing: '-0.5px' }}>
          Portfolio
        </Typography>
        <Typography variant="body2" sx={{ color: '#64748b', mt: 0.5 }}>
          Track your holdings, performance, and allocation
        </Typography>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          {
            label: 'Total Portfolio Value',
            value: formatMoney(totalValue),
            color: '#84cc16',
            trend: null,
          },
          {
            label: 'Total P&L',
            value: `${totalPnl >= 0 ? '+' : '-'}${formatMoney(totalPnl)}`,
            color: totalPnl >= 0 ? '#10b981' : '#ef4444',
            trend: totalPnlPercent,
          },
          {
            label: 'Holdings',
            value: String(holdings.length),
            color: '#f59e0b',
            trend: null,
          },
        ].map((card) => (
          <Grid item xs={12} md={4} key={card.label}>
            <Card
              sx={{
                borderRadius: 3,
                p: 3,
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0, left: 0, right: 0,
                  height: 2,
                  background: card.color,
                },
              }}
            >
              <Typography variant="caption" sx={{ color: '#64748b', textTransform: 'uppercase', letterSpacing: 1 }}>
                {card.label}
              </Typography>
              <Typography variant="h5" sx={{ color: card.color, fontWeight: 800, my: 0.5 }}>
                {card.value}
              </Typography>
              {card.trend != null && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  {card.trend >= 0 ? (
                    <TrendingUp sx={{ fontSize: 14, color: '#10b981' }} />
                  ) : (
                    <TrendingDown sx={{ fontSize: 14, color: '#ef4444' }} />
                  )}
                  <Typography
                    variant="caption"
                    sx={{ color: card.trend >= 0 ? '#10b981' : '#ef4444', fontWeight: 600 }}
                  >
                    {Math.abs(card.trend).toFixed(2)}%
                  </Typography>
                </Box>
              )}
            </Card>
          </Grid>
        ))}
      </Grid>

      {holdings.length === 0 ? (
        <Card
          sx={{
            border: '2px dashed rgba(164, 224, 21, 0.3)',
            borderRadius: 3,
            p: 8,
            textAlign: 'center',
          }}
        >
          <PieIcon sx={{ fontSize: 72, color: 'rgba(164, 224, 21, 0.3)', mb: 2 }} />
          <Typography variant="h6" sx={{ color: '#0f172a', fontWeight: 600, mb: 1 }}>
            No holdings yet
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748b' }}>
            Place trades from the Trading page to see your portfolio here
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {/* Performance Chart */}
          <Grid item xs={12} lg={8}>
            <Card
              sx={{
                borderRadius: 3,
                p: 3,
              }}
            >
              <Typography variant="h6" sx={{ color: '#0f172a', fontWeight: 700, mb: 3 }}>
                Performance History (7 Days)
              </Typography>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="perf" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#A4E015" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#A4E015" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${v.toFixed(0)}`}
                  />
                  <RechartsTooltip
                    contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, color: '#0f172a' }}
                    formatter={(v: number) => [formatMoney(v), 'Portfolio Value']}
                  />
                  <Area type="monotone" dataKey="value" stroke="#84cc16" strokeWidth={2} fill="url(#perf)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </Grid>

          {/* Allocation Pie */}
          <Grid item xs={12} lg={4}>
            <Card
              sx={{
                borderRadius: 3,
                p: 3,
                height: '100%',
              }}
            >
              <Typography variant="h6" sx={{ color: '#0f172a', fontWeight: 700, mb: 2 }}>
                Asset Allocation
              </Typography>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={allocationData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    labelLine={false}
                    label={CustomPieLabel}
                  >
                    {allocationData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, color: '#0f172a', fontSize: 12 }}
                    formatter={(v: number) => [`${v.toFixed(2)}%`, 'Allocation']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <Box sx={{ mt: 2 }}>
                {allocationData.map((item) => (
                  <Box key={item.name} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 10, height: 10, borderRadius: '50%', background: item.color }} />
                      <Typography variant="caption" sx={{ color: '#0f172a', fontWeight: 600 }}>{item.name}</Typography>
                    </Box>
                    <Typography variant="caption" sx={{ color: '#64748b' }}>
                      {item.value.toFixed(1)}%
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Card>
          </Grid>

          {/* Holdings Table */}
          <Grid item xs={12}>
            <Card
              sx={{
                borderRadius: 3,
              }}
            >
              <Box sx={{ p: 3, borderBottom: '1px solid #e2e8f0' }}>
                <Typography variant="h6" sx={{ color: '#0f172a', fontWeight: 700 }}>
                  Holdings
                </Typography>
              </Box>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      {['Asset', 'Amount', 'Avg Buy Price', 'Current Price', 'Value', 'P&L', 'Allocation'].map((h) => (
                        <TableCell
                          key={h}
                          sx={{
                            color: '#64748b',
                            fontWeight: 600,
                            fontSize: 11,
                            textTransform: 'uppercase',
                            letterSpacing: 0.5,
                            borderBottom: '1px solid #e2e8f0',
                            background: '#f8fafc',
                            py: 1.5,
                          }}
                        >
                          {h}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {holdings.map((h) => {
                      const isUp = h.pnl >= 0;
                      return (
                        <TableRow key={h.coinId} sx={{ '&:hover': { background: 'rgba(164, 224, 21, 0.08)' } }}>
                          <TableCell sx={{ borderBottom: '1px solid #e2e8f0', py: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Avatar src={h.coinImage} sx={{ width: 32, height: 32 }} />
                              <Box>
                                <Typography variant="body2" sx={{ color: '#0f172a', fontWeight: 600 }}>{h.coinName}</Typography>
                                <Typography variant="caption" sx={{ color: '#64748b' }}>{h.coinSymbol?.toUpperCase()}</Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ borderBottom: '1px solid #e2e8f0', color: '#0f172a', fontWeight: 600 }}>
                            {h.amount.toFixed(6)}
                          </TableCell>
                          <TableCell sx={{ borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>
                            ${h.avgBuyPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell sx={{ borderBottom: '1px solid #e2e8f0', color: '#0f172a', fontWeight: 600 }}>
                            ${h.currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell sx={{ borderBottom: '1px solid #e2e8f0', color: '#0f172a', fontWeight: 700 }}>
                            ${h.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </TableCell>
                          <TableCell sx={{ borderBottom: '1px solid #e2e8f0' }}>
                            <Box>
                              <Typography variant="body2" sx={{ color: isUp ? '#10b981' : '#ef4444', fontWeight: 700 }}>
                                {isUp ? '+' : '-'}${Math.abs(h.pnl).toFixed(2)}
                              </Typography>
                              <Typography variant="caption" sx={{ color: isUp ? '#10b981' : '#ef4444' }}>
                                {isUp ? '+' : ''}{h.pnlPercent.toFixed(2)}%
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>
                            {h.allocation.toFixed(1)}%
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default Portfolio;
