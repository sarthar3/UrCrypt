import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Card, Grid, Button, TextField, ToggleButton,
  ToggleButtonGroup, InputAdornment, Avatar, Chip, Alert,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Select, MenuItem, FormControl, InputLabel, Skeleton,
} from '@mui/material';
import { SwapHoriz, TrendingUp, TrendingDown, CheckCircle, Cancel } from '@mui/icons-material';
import { toast } from 'react-toastify';

import type { AppDispatch, RootState } from '../store';
import { fetchMarketPrices, selectCoin } from '../store/slices/marketSlice';
import { placeOrder, setOrderSide, setOrderType, fetchTradeHistory } from '../store/slices/tradingSlice';
import { getWallets } from '../store/slices/walletSlice';

// ─── Confirmation Dialog ─────────────────────────────────────────────────────
const ConfirmOrderDialog = ({
  open,
  onClose,
  onConfirm,
  order,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  order: any;
}) => (
  <Dialog
    open={open}
    onClose={onClose}
    PaperProps={{
      sx: { background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 3, minWidth: 380 },
    }}
  >
    <DialogTitle sx={{ color: '#0f172a', fontWeight: 700 }}>Confirm Order</DialogTitle>
    <DialogContent>
      <Box
        sx={{
          background: order?.side === 'BUY' ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
          border: `1px solid ${order?.side === 'BUY' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
          borderRadius: 2,
          p: 2,
          mb: 3,
          textAlign: 'center',
        }}
      >
        <Typography
          variant="h5"
          sx={{ color: order?.side === 'BUY' ? '#10b981' : '#ef4444', fontWeight: 800, mb: 0.5 }}
        >
          {order?.side} {order?.coinSymbol}
        </Typography>
        <Typography variant="caption" sx={{ color: '#64748b' }}>Market Order</Typography>
      </Box>
      {[
        { label: 'Amount', value: `${order?.amount} ${order?.coinSymbol}` },
        { label: 'Price per coin', value: `$${order?.price?.toLocaleString()}` },
        { label: 'Total', value: `$${(order?.amount * order?.price)?.toLocaleString(undefined, { minimumFractionDigits: 2 })}` },
      ].map(({ label, value }) => (
        <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid #e2e8f0' }}>
          <Typography variant="body2" sx={{ color: '#64748b' }}>{label}</Typography>
          <Typography variant="body2" sx={{ color: '#0f172a', fontWeight: 600 }}>{value}</Typography>
        </Box>
      ))}
    </DialogContent>
    <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
      <Button onClick={onClose} startIcon={<Cancel />} sx={{ color: '#64748b', textTransform: 'none', flex: 1 }}>
        Cancel
      </Button>
      <Button
        variant="contained"
        onClick={onConfirm}
        startIcon={<CheckCircle />}
        sx={{
          background: order?.side === 'BUY'
            ? 'linear-gradient(135deg, #10b981, #059669)'
            : 'linear-gradient(135deg, #ef4444, #dc2626)',
          textTransform: 'none',
          borderRadius: 2,
          flex: 1,
          fontWeight: 600,
          color: '#ffffff',
        }}
      >
        Confirm {order?.side}
      </Button>
    </DialogActions>
  </Dialog>
);

// ─── Main Trading Page ────────────────────────────────────────────────────────
const Trading: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { coins, selectedCoin, isLoading: marketLoading } = useSelector((s: RootState) => s.market);
  const { orderSide, orderType, isSubmitting, orders, error } = useSelector((s: RootState) => s.trading);
  const { wallets } = useSelector((s: RootState) => s.wallet);

  const [amount, setAmount] = useState('');
  const [limitPrice, setLimitPrice] = useState('');
  const [selectedWalletId, setSelectedWalletId] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    dispatch(fetchMarketPrices({ perPage: 50 }));
    dispatch(getWallets());
    dispatch(fetchTradeHistory());
  }, [dispatch]);

  useEffect(() => {
    if (wallets.length > 0 && !selectedWalletId) {
      setSelectedWalletId(wallets[0].id);
    }
  }, [wallets, selectedWalletId]);

  const currentPrice = selectedCoin?.current_price ?? 0;
  const effectivePrice = orderType === 'LIMIT' && limitPrice ? parseFloat(limitPrice) : currentPrice;
  const totalCost = (parseFloat(amount) || 0) * effectivePrice;

  const handlePlaceOrder = () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    if (!selectedCoin) {
      toast.error('Select a coin to trade');
      return;
    }
    setPendingOrder({
      side: orderSide,
      coinId: selectedCoin.id,
      coinSymbol: selectedCoin.symbol?.toUpperCase(),
      amount: parseFloat(amount),
      price: effectivePrice,
    });
    setConfirmOpen(true);
  };

  const handleConfirmOrder = async () => {
    setConfirmOpen(false);
    const result = await dispatch(
      placeOrder({
        coinId: pendingOrder.coinId,
        coinSymbol: pendingOrder.coinSymbol,
        type: pendingOrder.side,
        orderType,
        amount: pendingOrder.amount,
        price: pendingOrder.price,
        walletId: selectedWalletId,
      })
    );
    if (placeOrder.fulfilled.match(result)) {
      toast.success(`${pendingOrder.side} order placed successfully!`);
      setAmount('');
      setPendingOrder(null);
    }
  };

  const filteredCoins = coins.filter(
    (c: any) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatPrice = (p: number) =>
    p < 1 ? `$${p.toFixed(6)}` : `$${p.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 800, letterSpacing: '-0.5px' }}>
          Trading
        </Typography>
        <Typography variant="body2" sx={{ color: '#64748b', mt: 0.5 }}>
          Buy and sell cryptocurrencies at market price
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Coin Selector */}
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              borderRadius: 3,
              height: 600,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box sx={{ p: 2, borderBottom: '1px solid #e2e8f0' }}>
              <Typography variant="subtitle2" sx={{ color: '#0f172a', fontWeight: 700, mb: 1.5 }}>
                Select Coin
              </Typography>
              <TextField
                fullWidth
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                size="small"
                InputProps={{
                  sx: { color: '#0f172a', background: '#f8fafc', borderRadius: 2, fontSize: 13 },
                }}
              />
            </Box>
            <Box sx={{ flex: 1, overflow: 'auto' }}>
              {marketLoading && coins.length === 0
                ? Array.from({ length: 8 }).map((_, i) => (
                    <Box key={i} sx={{ p: 1.5 }}>
                      <Skeleton variant="rounded" height={44} sx={{ borderRadius: 2 }} />
                    </Box>
                  ))
                : filteredCoins.map((coin: any) => {
                    const isUp = coin.price_change_percentage_24h >= 0;
                    const active = selectedCoin?.id === coin.id;
                    return (
                      <Box
                        key={coin.id}
                        onClick={() => dispatch(selectCoin(coin))}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.5,
                          p: 1.5,
                          cursor: 'pointer',
                          background: active ? 'rgba(164, 224, 21, 0.15)' : 'transparent',
                          borderLeft: active ? '3px solid #84cc16' : '3px solid transparent',
                          transition: 'all 0.15s',
                          '&:hover': { background: 'rgba(164, 224, 21, 0.08)' },
                        }}
                      >
                        <Avatar src={coin.image} sx={{ width: 32, height: 32 }} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="body2" sx={{ color: '#0f172a', fontWeight: 600 }} noWrap>
                            {coin.symbol?.toUpperCase()}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#64748b' }} noWrap>
                            {coin.name}
                          </Typography>
                        </Box>
                        <Box sx={{ textAlign: 'right' }}>
                          <Typography variant="caption" sx={{ color: '#0f172a', fontWeight: 600, display: 'block' }}>
                            {formatPrice(coin.current_price)}
                          </Typography>
                          <Typography variant="caption" sx={{ color: isUp ? '#10b981' : '#ef4444', fontWeight: 600 }}>
                            {isUp ? '+' : ''}{coin.price_change_percentage_24h?.toFixed(2)}%
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })}
            </Box>
          </Card>
        </Grid>

        {/* Order Form */}
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              borderRadius: 3,
              p: 3,
            }}
          >
            {selectedCoin ? (
              <>
                {/* Coin Info */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, pb: 3, borderBottom: '1px solid #e2e8f0' }}>
                  <Avatar src={selectedCoin.image} sx={{ width: 44, height: 44 }} />
                  <Box>
                    <Typography variant="h6" sx={{ color: '#0f172a', fontWeight: 700 }}>
                      {selectedCoin.name}
                    </Typography>
                    <Typography variant="h6" sx={{ color: '#84cc16', fontWeight: 800 }}>
                      {formatPrice(currentPrice)}
                    </Typography>
                  </Box>
                  <Box sx={{ ml: 'auto' }}>
                    <Chip
                      label={`${selectedCoin.price_change_percentage_24h >= 0 ? '+' : ''}${selectedCoin.price_change_percentage_24h?.toFixed(2)}%`}
                      size="small"
                      icon={selectedCoin.price_change_percentage_24h >= 0 ? <TrendingUp sx={{ fontSize: 12 }} /> : <TrendingDown sx={{ fontSize: 12 }} />}
                      sx={{
                        background: selectedCoin.price_change_percentage_24h >= 0 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                        color: selectedCoin.price_change_percentage_24h >= 0 ? '#10b981' : '#ef4444',
                        border: `1px solid ${selectedCoin.price_change_percentage_24h >= 0 ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
                        fontWeight: 700,
                      }}
                    />
                  </Box>
                </Box>

                {/* Buy / Sell toggle */}
                <ToggleButtonGroup
                  value={orderSide}
                  exclusive
                  onChange={(_, v) => v && dispatch(setOrderSide(v))}
                  fullWidth
                  sx={{ mb: 3 }}
                >
                  <ToggleButton
                    value="BUY"
                    sx={{
                      borderRadius: '10px !important',
                      border: '1px solid rgba(16,185,129,0.3) !important',
                      color: orderSide === 'BUY' ? '#fff' : '#10b981',
                      background: orderSide === 'BUY' ? 'linear-gradient(135deg, #10b981, #059669) !important' : 'transparent',
                      fontWeight: 700,
                      py: 1,
                      mr: 1,
                      transition: 'all 0.2s',
                    }}
                  >
                    Buy
                  </ToggleButton>
                  <ToggleButton
                    value="SELL"
                    sx={{
                      borderRadius: '10px !important',
                      border: '1px solid rgba(239,68,68,0.3) !important',
                      color: orderSide === 'SELL' ? '#fff' : '#ef4444',
                      background: orderSide === 'SELL' ? 'linear-gradient(135deg, #ef4444, #dc2626) !important' : 'transparent',
                      fontWeight: 700,
                      py: 1,
                      transition: 'all 0.2s',
                    }}
                  >
                    Sell
                  </ToggleButton>
                </ToggleButtonGroup>

                {/* Order Type */}
                <ToggleButtonGroup
                  value={orderType}
                  exclusive
                  onChange={(_, v) => v && dispatch(setOrderType(v))}
                  size="small"
                  sx={{ mb: 2.5 }}
                >
                  {['MARKET', 'LIMIT'].map((t) => (
                    <ToggleButton
                      key={t}
                      value={t}
                      sx={{
                        fontSize: 12,
                        px: 2,
                        color: orderType === t ? '#84cc16' : '#64748b',
                        background: orderType === t ? 'rgba(164, 224, 21, 0.15) !important' : 'transparent',
                        border: `1px solid ${orderType === t ? 'rgba(164, 224, 21, 0.3)' : '#e2e8f0'} !important`,
                        textTransform: 'none',
                        borderRadius: '8px !important',
                        mr: '4px !important',
                      }}
                    >
                      {t[0] + t.slice(1).toLowerCase()}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>

                {/* Wallet select */}
                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <InputLabel sx={{ color: '#64748b' }}>Wallet</InputLabel>
                  <Select
                    value={selectedWalletId}
                    onChange={(e) => setSelectedWalletId(e.target.value)}
                    label="Wallet"
                    sx={{ color: '#0f172a' }}
                  >
                    {wallets.map((w: any) => (
                      <MenuItem key={w.id} value={w.id}>{w.name} ({w.blockchain})</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Limit price */}
                {orderType === 'LIMIT' && (
                  <TextField
                    fullWidth
                    label="Limit Price (USD)"
                    value={limitPrice}
                    onChange={(e) => setLimitPrice(e.target.value)}
                    type="number"
                    size="small"
                    sx={{ mb: 2 }}
                    InputLabelProps={{ sx: { color: '#64748b' } }}
                    InputProps={{
                      startAdornment: <InputAdornment position="start"><Typography sx={{ color: '#64748b' }}>$</Typography></InputAdornment>,
                      sx: { color: '#0f172a' },
                    }}
                  />
                )}

                {/* Amount */}
                <TextField
                  fullWidth
                  label={`Amount (${selectedCoin.symbol?.toUpperCase()})`}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  type="number"
                  size="small"
                  sx={{ mb: 1 }}
                  InputLabelProps={{ sx: { color: '#64748b' } }}
                  InputProps={{ sx: { color: '#0f172a' } }}
                />

                {/* Quick amounts */}
                <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                  {['25%', '50%', '75%', '100%'].map((pct) => (
                    <Button
                      key={pct}
                      size="small"
                      onClick={() => {
                        const pctNum = parseInt(pct) / 100;
                        setAmount(String(((pctNum * 1000) / effectivePrice).toFixed(6)));
                      }}
                      sx={{
                        flex: 1,
                        fontSize: 11,
                        color: '#64748b',
                        border: '1px solid #e2e8f0',
                        borderRadius: 1.5,
                        minWidth: 0,
                        py: 0.4,
                        textTransform: 'none',
                        '&:hover': { background: 'rgba(164, 224, 21, 0.08)', borderColor: '#84cc16' },
                      }}
                    >
                      {pct}
                    </Button>
                  ))}
                </Box>

                {/* Total */}
                <Box
                  sx={{
                    display: 'flex', justifyContent: 'space-between',
                    p: 2, mb: 3,
                    background: '#f8fafc',
                    borderRadius: 2,
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <Typography variant="body2" sx={{ color: '#64748b' }}>Total</Typography>
                  <Typography variant="body2" sx={{ color: '#0f172a', fontWeight: 700 }}>
                    ${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                </Box>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                {/* Submit */}
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handlePlaceOrder}
                  disabled={isSubmitting || !amount}
                  sx={{
                    background:
                      orderSide === 'BUY'
                        ? 'linear-gradient(135deg, #10b981, #059669)'
                        : 'linear-gradient(135deg, #ef4444, #dc2626)',
                    textTransform: 'none',
                    py: 1.5,
                    borderRadius: 2,
                    fontWeight: 700,
                    fontSize: 16,
                    color: '#ffffff',
                    boxShadow: `0 4px 15px ${orderSide === 'BUY' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                  }}
                >
                  {isSubmitting ? 'Processing...' : `${orderSide} ${selectedCoin.symbol?.toUpperCase()}`}
                </Button>
              </>
            ) : (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <SwapHoriz sx={{ fontSize: 64, color: 'rgba(164, 224, 21, 0.3)', mb: 2 }} />
                <Typography variant="h6" sx={{ color: '#64748b' }}>
                  Select a coin to trade
                </Typography>
              </Box>
            )}
          </Card>
        </Grid>

        {/* Trade History */}
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              borderRadius: 3,
              p: 3,
              height: '100%',
            }}
          >
            <Typography variant="h6" sx={{ color: '#0f172a', fontWeight: 700, mb: 2 }}>
              Trade History
            </Typography>
            {orders.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <Typography variant="body2" sx={{ color: '#64748b' }}>
                  No trades yet. Place your first order!
                </Typography>
              </Box>
            ) : (
              <Box sx={{ maxHeight: 500, overflow: 'auto' }}>
                {orders.map((order: any) => (
                  <Box
                    key={order.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      p: 1.5,
                      mb: 1,
                      borderRadius: 2,
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <Box
                      sx={{
                        width: 36, height: 36, borderRadius: 2,
                        background: order.type === 'BUY' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      {order.type === 'BUY' ? (
                        <TrendingUp sx={{ color: '#10b981', fontSize: 18 }} />
                      ) : (
                        <TrendingDown sx={{ color: '#ef4444', fontSize: 18 }} />
                      )}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ color: '#0f172a', fontWeight: 600 }}>
                        {order.type} {order.coinSymbol}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#64748b' }}>
                        {order.amount} @ ${order.price?.toLocaleString()}
                      </Typography>
                    </Box>
                    <Chip
                      label={order.status}
                      size="small"
                      sx={{
                        fontSize: 10,
                        background: 'rgba(16,185,129,0.1)',
                        color: '#10b981',
                        border: '1px solid rgba(16,185,129,0.2)',
                      }}
                    />
                  </Box>
                ))}
              </Box>
            )}
          </Card>
        </Grid>
      </Grid>

      <ConfirmOrderDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmOrder}
        order={pendingOrder}
      />
    </Box>
  );
};

export default Trading;
