import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Card, CardContent, Button, Grid, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Select, MenuItem, FormControl, InputLabel, Alert, IconButton,
  Skeleton, Tabs, Tab, Tooltip,
} from '@mui/material';
import {
  Add, FileUpload, AccountBalanceWallet, ContentCopy,
  Delete, Send, Refresh,
} from '@mui/icons-material';
import { toast } from 'react-toastify';

import type { AppDispatch, RootState } from '../store';
import {
  getWallets, createWallet, importWallet,
  getWalletBalance, getTransactions, deleteWallet, selectWallet,
} from '../store/slices/walletSlice';

const BLOCKCHAINS = [
  { value: 'ETHEREUM', label: 'Ethereum', symbol: 'ETH', color: '#627eea' },
  { value: 'POLYGON', label: 'Polygon', symbol: 'MATIC', color: '#8247e5' },
  { value: 'BSC', label: 'BNB Smart Chain', symbol: 'BNB', color: '#f3ba2f' },
  { value: 'ARBITRUM', label: 'Arbitrum', symbol: 'ETH', color: '#28a0f0' },
  { value: 'BASE', label: 'Base', symbol: 'ETH', color: '#0052ff' },
];

const blockchainInfo = (blockchain: string) =>
  BLOCKCHAINS.find((b) => b.value === blockchain) ?? BLOCKCHAINS[0];

// ─── Create Wallet Dialog ───────────────────────────────────────────────────────
const CreateWalletDialog = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((s: RootState) => s.wallet);
  const [name, setName] = useState('');
  const [blockchain, setBlockchain] = useState('ETHEREUM');

  const handleCreate = async () => {
    if (!name.trim()) return;
    const result = await dispatch(createWallet({ name, blockchain, password: '' }));
    if (createWallet.fulfilled.match(result)) {
      toast.success('Wallet created!');
      onClose();
      setName('');
      setBlockchain('ETHEREUM');
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 3,
          minWidth: 400,
        },
      }}
    >
      <DialogTitle sx={{ color: '#0f172a', fontWeight: 700 }}>Create New Wallet</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <TextField
          fullWidth
          label="Wallet Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          sx={{ mb: 2, mt: 1 }}
          InputLabelProps={{ sx: { color: '#64748b' } }}
          InputProps={{ sx: { color: '#0f172a' } }}
        />
        <FormControl fullWidth>
          <InputLabel sx={{ color: '#64748b' }}>Blockchain</InputLabel>
          <Select
            value={blockchain}
            onChange={(e) => setBlockchain(e.target.value)}
            label="Blockchain"
            sx={{ color: '#0f172a' }}
          >
            {BLOCKCHAINS.map((b) => (
              <MenuItem key={b.value} value={b.value}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: b.color }} />
                  {b.label}
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose} sx={{ color: '#64748b', textTransform: 'none' }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleCreate}
          disabled={!name.trim() || isLoading}
          sx={{
            background: 'linear-gradient(135deg, #A4E015, #84cc16)',
            color: '#0f172a',
            textTransform: 'none',
            borderRadius: 2,
          }}
        >
          {isLoading ? 'Creating...' : 'Create Wallet'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// ─── Import Wallet Dialog ───────────────────────────────────────────────────────
const ImportWalletDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((s: RootState) => s.wallet);
  const [name, setName] = useState('');
  const [blockchain, setBlockchain] = useState('ETHEREUM');
  const [importMethod, setImportMethod] = useState<'mnemonic' | 'privateKey'>('mnemonic');
  const [mnemonic, setMnemonic] = useState('');
  const [privateKey, setPrivateKey] = useState('');

  const handleImport = async () => {
    const result = await dispatch(
      importWallet({
        name,
        blockchain,
        mnemonic: importMethod === 'mnemonic' ? mnemonic : undefined,
        privateKey: importMethod === 'privateKey' ? privateKey : undefined,
        password: '',
      })
    );
    if (importWallet.fulfilled.match(result)) {
      toast.success('Wallet imported!');
      onClose();
      setName(''); setMnemonic(''); setPrivateKey('');
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: { background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 3, minWidth: 460 },
      }}
    >
      <DialogTitle sx={{ color: '#0f172a', fontWeight: 700 }}>Import Wallet</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <TextField
          fullWidth label="Wallet Name" value={name}
          onChange={(e) => setName(e.target.value)}
          sx={{ mb: 2, mt: 1 }}
          InputLabelProps={{ sx: { color: '#64748b' } }}
          InputProps={{ sx: { color: '#0f172a' } }}
        />
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel sx={{ color: '#64748b' }}>Blockchain</InputLabel>
          <Select value={blockchain} onChange={(e) => setBlockchain(e.target.value)} label="Blockchain" sx={{ color: '#0f172a' }}>
            {BLOCKCHAINS.map((b) => (
              <MenuItem key={b.value} value={b.value}>{b.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Tabs
          value={importMethod}
          onChange={(_, v) => setImportMethod(v)}
          sx={{ mb: 2, '& .MuiTab-root': { color: '#64748b', textTransform: 'none' }, '& .Mui-selected': { color: '#84cc16' } }}
        >
          <Tab value="mnemonic" label="Seed Phrase" />
          <Tab value="privateKey" label="Private Key" />
        </Tabs>
        {importMethod === 'mnemonic' ? (
          <TextField
            fullWidth multiline rows={3} label="Enter 12 or 24 word seed phrase"
            value={mnemonic} onChange={(e) => setMnemonic(e.target.value)}
            InputLabelProps={{ sx: { color: '#64748b' } }}
            InputProps={{ sx: { color: '#0f172a', fontFamily: 'monospace' } }}
          />
        ) : (
          <TextField
            fullWidth label="Private Key (0x...)"
            value={privateKey} onChange={(e) => setPrivateKey(e.target.value)}
            InputLabelProps={{ sx: { color: '#64748b' } }}
            InputProps={{ sx: { color: '#0f172a', fontFamily: 'monospace' } }}
          />
        )}
        <Alert severity="warning" sx={{ mt: 2, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.15)', color: '#b45309' }}>
          Never share your seed phrase or private key. We encrypt and store it securely.
        </Alert>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose} sx={{ color: '#64748b', textTransform: 'none' }}>Cancel</Button>
        <Button
          variant="contained" onClick={handleImport}
          disabled={isLoading || !name.trim()}
          sx={{
            background: 'linear-gradient(135deg, #A4E015, #84cc16)',
            color: '#0f172a',
            textTransform: 'none',
            borderRadius: 2,
          }}
        >
          {isLoading ? 'Importing...' : 'Import Wallet'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// ─── Wallet Card ───────────────────────────────────────────────────────────────
const WalletCard = ({ wallet, selected, onClick }: { wallet: any; selected: boolean; onClick: () => void }) => {
  const info = blockchainInfo(wallet.blockchain);
  const copyAddress = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(wallet.address);
    toast.success('Address copied!');
  };

  return (
    <Card
      onClick={onClick}
      sx={{
        background: selected
          ? 'linear-gradient(135deg, rgba(164, 224, 21, 0.15), rgba(132, 204, 22, 0.08))'
          : '#ffffff',
        border: selected ? '2px solid #84cc16' : '1px solid #e2e8f0',
        borderRadius: 3,
        cursor: 'pointer',
        transition: 'all 0.2s',
        '&:hover': { border: '1px solid #84cc16', transform: 'translateY(-2px)' },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
          <Box>
            <Typography variant="body2" sx={{ color: '#0f172a', fontWeight: 700 }}>{wallet.name}</Typography>
            <Chip
              label={info.label}
              size="small"
              sx={{ background: `${info.color}20`, color: info.color, border: `1px solid ${info.color}30`, fontSize: 10, height: 20, mt: 0.5 }}
            />
          </Box>
          <Box
            sx={{
              width: 36, height: 36, borderRadius: 2,
              background: `${info.color}20`, border: `1px solid ${info.color}30`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <AccountBalanceWallet sx={{ color: info.color, fontSize: 18 }} />
          </Box>
        </Box>
        <Typography variant="h6" sx={{ color: '#0f172a', fontWeight: 700, mb: 1 }}>
          {parseFloat(wallet.balance || '0').toFixed(6)} {info.symbol}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Typography variant="caption" sx={{ color: '#64748b', fontFamily: 'monospace', flex: 1 }} noWrap>
            {wallet.address}
          </Typography>
          <Tooltip title="Copy address">
            <IconButton size="small" onClick={copyAddress} sx={{ color: '#64748b' }}>
              <ContentCopy sx={{ fontSize: 14 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </CardContent>
    </Card>
  );
};

// ─── Main Wallet Page ───────────────────────────────────────────────────────────
const Wallet: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { wallets, selectedWallet, transactions, isLoading } = useSelector((s: RootState) => s.wallet);

  const [createOpen, setCreateOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    dispatch(getWallets());
  }, [dispatch]);

  useEffect(() => {
    if (selectedWallet) {
      dispatch(getWalletBalance(selectedWallet.id));
      dispatch(getTransactions({ walletId: selectedWallet.id }));
    }
  }, [selectedWallet, dispatch]);

  const handleSelectWallet = (wallet: any) => {
    dispatch(selectWallet(wallet));
  };

  const handleRefreshBalance = () => {
    if (selectedWallet) {
      dispatch(getWalletBalance(selectedWallet.id));
      toast.info('Balance refreshed');
    }
  };

  const handleDeleteWallet = async () => {
    if (!selectedWallet) return;
    const result = await dispatch(deleteWallet({ walletId: selectedWallet.id, password: '' }));
    if (deleteWallet.fulfilled.match(result)) {
      toast.success('Wallet deleted');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 800, letterSpacing: '-0.5px' }}>
            My Wallets
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748b', mt: 0.5 }}>
            {wallets.length} wallet{wallets.length !== 1 ? 's' : ''} connected
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<FileUpload />}
            onClick={() => setImportOpen(true)}
            sx={{
              borderColor: 'rgba(164, 224, 21, 0.4)',
              color: '#84cc16',
              textTransform: 'none',
              borderRadius: 2,
              '&:hover': { borderColor: '#84cc16', background: 'rgba(164, 224, 21, 0.08)' },
            }}
          >
            Import
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setCreateOpen(true)}
            sx={{
              background: 'linear-gradient(135deg, #A4E015, #84cc16)',
              color: '#0f172a',
              textTransform: 'none',
              borderRadius: 2,
              boxShadow: '0 4px 15px rgba(164, 224, 21, 0.2)',
            }}
          >
            Create Wallet
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Wallet List */}
        <Grid item xs={12} md={5}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {isLoading && wallets.length === 0 ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} variant="rounded" height={130} sx={{ borderRadius: 3 }} />
              ))
            ) : wallets.length === 0 ? (
              <Card
                sx={{
                  border: '2px dashed rgba(164, 224, 21, 0.3)',
                  borderRadius: 3,
                  p: 5,
                  textAlign: 'center',
                }}
              >
                <AccountBalanceWallet sx={{ fontSize: 56, color: 'rgba(164, 224, 21, 0.4)', mb: 2 }} />
                <Typography variant="h6" sx={{ color: '#0f172a', fontWeight: 600, mb: 1 }}>
                  No wallets yet
                </Typography>
                <Typography variant="body2" sx={{ color: '#64748b', mb: 3 }}>
                  Create or import a wallet to get started
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => setCreateOpen(true)}
                  sx={{
                    background: 'linear-gradient(135deg, #A4E015, #84cc16)',
                    color: '#0f172a',
                    textTransform: 'none',
                    borderRadius: 2,
                  }}
                >
                  Create Your First Wallet
                </Button>
              </Card>
            ) : (
              wallets.map((wallet) => (
                <WalletCard
                  key={wallet.id}
                  wallet={wallet}
                  selected={selectedWallet?.id === wallet.id}
                  onClick={() => handleSelectWallet(wallet)}
                />
              ))
            )}
          </Box>
        </Grid>

        {/* Wallet Detail */}
        <Grid item xs={12} md={7}>
          {selectedWallet ? (
            <Card
              sx={{
                borderRadius: 3,
              }}
            >
              <CardContent sx={{ p: 3 }}>
                {/* Wallet header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6" sx={{ color: '#0f172a', fontWeight: 700 }}>
                    {selectedWallet.name}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Tooltip title="Refresh balance">
                      <IconButton size="small" onClick={handleRefreshBalance} sx={{ color: '#64748b' }}>
                        <Refresh fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete wallet">
                      <IconButton size="small" onClick={handleDeleteWallet} sx={{ color: 'rgba(239,68,68,0.6)' }}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>

                {/* Balance */}
                <Box
                  sx={{
                    background: 'linear-gradient(135deg, rgba(164, 224, 21, 0.15), rgba(132, 204, 22, 0.08))',
                    border: '1px solid rgba(164, 224, 21, 0.2)',
                    borderRadius: 2,
                    p: 2.5,
                    mb: 3,
                    textAlign: 'center',
                  }}
                >
                  <Typography variant="caption" sx={{ color: '#64748b' }}>
                    Total Balance
                  </Typography>
                  <Typography variant="h4" sx={{ color: '#0f172a', fontWeight: 800, my: 0.5 }}>
                    {parseFloat(selectedWallet.balance || '0').toFixed(6)}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#84cc16', fontWeight: 700 }}>
                    {blockchainInfo(selectedWallet.blockchain).symbol}
                  </Typography>
                </Box>

                {/* Address */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="caption" sx={{ color: '#64748b', mb: 1, display: 'block' }}>
                    Wallet Address
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex', alignItems: 'center', gap: 1,
                      background: '#f8fafc', borderRadius: 2, p: 1.5,
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{ color: '#64748b', fontFamily: 'monospace', flex: 1, wordBreak: 'break-all' }}
                    >
                      {selectedWallet.address}
                    </Typography>
                    <Tooltip title="Copy">
                      <IconButton
                        size="small"
                        onClick={() => {
                          navigator.clipboard.writeText(selectedWallet.address);
                          toast.success('Copied!');
                        }}
                        sx={{ color: '#84cc16', flexShrink: 0 }}
                      >
                        <ContentCopy fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>

                {/* Tabs: Transactions */}
                <Tabs
                  value={activeTab}
                  onChange={(_, v) => setActiveTab(v)}
                  sx={{ mb: 2, '& .MuiTab-root': { textTransform: 'none', color: '#64748b' }, '& .Mui-selected': { color: '#84cc16' } }}
                >
                  <Tab label="Transactions" />
                </Tabs>

                {transactions.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Send sx={{ fontSize: 40, color: 'rgba(164, 224, 21, 0.3)', mb: 1 }} />
                    <Typography variant="body2" sx={{ color: '#64748b' }}>
                      No transactions yet
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
                    {transactions.map((tx: any) => (
                      <Box
                        key={tx.id}
                        sx={{
                          display: 'flex', alignItems: 'center', gap: 2, p: 1.5,
                          borderRadius: 2, mb: 1,
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        <Box
                          sx={{
                            width: 36, height: 36, borderRadius: '50%',
                            background: tx.status === 'CONFIRMED' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}
                        >
                          <Send sx={{ fontSize: 16, color: tx.status === 'CONFIRMED' ? '#10b981' : '#f59e0b' }} />
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="caption" sx={{ color: '#0f172a', fontWeight: 600 }}>
                            Sent {tx.value} ETH
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }} noWrap>
                            To: {tx.to}
                          </Typography>
                        </Box>
                        <Chip
                          label={tx.status}
                          size="small"
                          sx={{
                            fontSize: 10,
                            background: tx.status === 'CONFIRMED' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                            color: tx.status === 'CONFIRMED' ? '#10b981' : '#f59e0b',
                            border: `1px solid ${tx.status === 'CONFIRMED' ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'}`,
                          }}
                        />
                      </Box>
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card
              sx={{
                borderRadius: 3,
                p: 6,
                textAlign: 'center',
              }}
            >
              <AccountBalanceWallet sx={{ fontSize: 64, color: 'rgba(164, 224, 21, 0.3)', mb: 2 }} />
              <Typography variant="h6" sx={{ color: '#64748b' }}>
                Select a wallet to view details
              </Typography>
            </Card>
          )}
        </Grid>
      </Grid>

      <CreateWalletDialog open={createOpen} onClose={() => setCreateOpen(false)} />
      <ImportWalletDialog open={importOpen} onClose={() => setImportOpen(false)} />
    </Box>
  );
};

export default Wallet;
