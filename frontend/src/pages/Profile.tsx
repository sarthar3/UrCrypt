import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Card, Grid, TextField, Button,
  Avatar, Switch, Chip, Tabs, Tab, MenuItem, Select, FormControl, InputLabel,
  Alert
} from '@mui/material';
import {
  Person, Lock, Security, Save, CheckCircle,
  VerifiedUser, AccountBalance, CreditCard, Receipt,
  Link as LinkIcon, CloudUpload, Delete
} from '@mui/icons-material';
import { toast } from 'react-toastify';

import type { AppDispatch, RootState } from '../store';
import { getUserProfile, updateUserProfile, changePassword } from '../store/slices/userSlice';

// ─── Custom Google Icon SVG ──────────────────────────────────────────────────
const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" style={{ marginRight: 8, display: 'inline-block', verticalAlign: 'middle' }}>
    <path fill="#EA4335" d="M12 5.04c1.83 0 3.22.78 3.92 1.44l2.91-2.91C17.06 1.83 14.75 1 12 1 7.35 1 3.4 3.65 1.48 7.5l3.58 2.78C5.97 7.02 8.74 5.04 12 5.04z" />
    <path fill="#4285F4" d="M23.49 12.27c0-.82-.07-1.61-.21-2.38H12v4.51h6.44c-.28 1.47-1.11 2.72-2.36 3.56l3.66 2.84c2.14-1.98 3.39-4.89 3.39-8.53z" />
    <path fill="#FBBC05" d="M5.06 10.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28L1.48 6.94C.54 8.82 0 10.91 0 13s.54 4.18 1.48 6.06l3.58-2.78c-.24-.72-.38-1.49-.38-2.28z" />
    <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.66-2.84c-1.1.74-2.52 1.18-4.3 1.18-3.26 0-6.03-1.98-7.01-4.96L1.41 16.2C3.33 20.05 7.28 23 12 23z" />
  </svg>
);

// ─── Section Card ─────────────────────────────────────────────────────────────
const SectionCard = ({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) => (
  <Card
    sx={{
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: 3,
      mb: 3,
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.02)',
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 3, borderBottom: '1px solid #e2e8f0' }}>
      <Box sx={{ color: '#84cc16', display: 'flex', alignItems: 'center' }}>{icon}</Box>
      <Typography variant="h6" sx={{ color: '#0f172a', fontWeight: 700 }}>{title}</Typography>
    </Box>
    <Box sx={{ p: 3 }}>{children}</Box>
  </Card>
);

// ─── Input Styling ────────────────────────────────────────────────────────────
const inputSx = {
  '& .MuiOutlinedInput-root': {
    color: '#0f172a',
    backgroundColor: '#ffffff',
    '& fieldset': {
      borderColor: '#e2e8f0',
    },
    '&:hover fieldset': {
      borderColor: '#cbd5e1',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#84cc16',
    }
  },
  '& .MuiInputLabel-root': { color: '#64748b' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#84cc16' }
};

// ─── Profile Page ──────────────────────────────────────────────────────────────
const Profile: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile, isLoading } = useSelector((s: RootState) => s.user);
  const { user } = useSelector((s: RootState) => s.auth);

  const [activeTab, setActiveTab] = useState(0);

  // General profile inputs
  const [profileForm, setProfileForm] = useState({ first_name: '', last_name: '', phone: '', country: '' });
  const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [profileSaved, setProfileSaved] = useState(false);

  // KYC Mock state
  const [kycStatus, setKycStatus] = useState('UNVERIFIED'); // 'UNVERIFIED', 'PENDING', 'VERIFIED'
  const [kycDocType, setKycDocType] = useState('passport');
  const [kycDocNum, setKycDocNum] = useState('');
  const [kycFileFront, setKycFileFront] = useState<string | null>(null);

  // Connected Accounts state
  const [googleConnected, setGoogleConnected] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('');

  // Bank Details state
  const [bankDetails, setBankDetails] = useState({
    bankName: '',
    holderName: '',
    accountNumber: '',
    routingNumber: ''
  });
  const [bankSaved, setBankSaved] = useState(false);

  // Card Details state
  const [cardDetails, setCardDetails] = useState({
    cardholderName: '',
    cardNumber: '',
    expiryDate: '',
    cvv: ''
  });
  const [cardSaved, setCardSaved] = useState(false);

  // Billing Address state
  const [billingAddress, setBillingAddress] = useState({
    street: '',
    apartment: '',
    city: '',
    state: '',
    zip: '',
    country: ''
  });
  const [billingSaved, setBillingSaved] = useState(false);

  useEffect(() => {
    dispatch(getUserProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setProfileForm({
        first_name: profile.first_name ?? '',
        last_name: profile.last_name ?? '',
        phone: profile.phone ?? '',
        country: profile.country ?? '',
      });
      if (profile.kyc_status) {
        setKycStatus(profile.kyc_status);
      }
      if (profile.kyc_doc_type) {
        setKycDocType(profile.kyc_doc_type);
      }
      if (profile.kyc_doc_num) {
        setKycDocNum(profile.kyc_doc_num);
      }
      if (profile.kyc_file_front) {
        setKycFileFront(profile.kyc_file_front);
      }
      if (profile.google_connected !== undefined) {
        setGoogleConnected(profile.google_connected);
      }
      if (profile.google_email) {
        setGoogleEmail(profile.google_email);
      }
      if (profile.bank_details) {
        setBankDetails({
          bankName: profile.bank_details.bankName ?? '',
          holderName: profile.bank_details.holderName ?? '',
          accountNumber: profile.bank_details.accountNumber ?? '',
          routingNumber: profile.bank_details.routingNumber ?? '',
        });
      }
      if (profile.card_details) {
        setCardDetails({
          cardholderName: profile.card_details.cardholderName ?? '',
          cardNumber: profile.card_details.cardNumber ?? '',
          expiryDate: profile.card_details.expiryDate ?? '',
          cvv: profile.card_details.cvv ?? '',
        });
      }
      if (profile.billing_address) {
        setBillingAddress({
          street: profile.billing_address.street ?? '',
          apartment: profile.billing_address.apartment ?? '',
          city: profile.billing_address.city ?? '',
          state: profile.billing_address.state ?? '',
          zip: profile.billing_address.zip ?? '',
          country: profile.billing_address.country ?? '',
        });
      }
    }
  }, [profile]);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleSaveProfile = async () => {
    const result = await dispatch(updateUserProfile(profileForm));
    if (updateUserProfile.fulfilled.match(result)) {
      toast.success('Profile updated successfully!');
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    }
  };

  const handleChangePassword = async () => {
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast.error('Passwords do not match');
      return;
    }
    const result = await dispatch(changePassword({
      currentPassword: passwordForm.current_password,
      newPassword: passwordForm.new_password,
    }));
    if (changePassword.fulfilled.match(result)) {
      toast.success('Password changed successfully!');
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
    } else {
      toast.error('Failed to change password');
    }
  };

  // KYC submission handler
  const handleKycSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kycDocNum) {
      toast.error('Please enter your document number');
      return;
    }
    if (!kycFileFront) {
      toast.error('Please upload front of document');
      return;
    }
    const result = await dispatch(updateUserProfile({
      kyc_status: 'PENDING',
      kyc_doc_type: kycDocType,
      kyc_doc_num: kycDocNum,
      kyc_file_front: kycFileFront,
    }));
    if (updateUserProfile.fulfilled.match(result)) {
      toast.success('KYC Verification request submitted!');
    }
  };

  // Google account link handler
  const handleGoogleConnect = async () => {
    const nextConnected = !googleConnected;
    const email = nextConnected
      ? (profileForm.first_name ? `${profileForm.first_name.toLowerCase()}@gmail.com` : 'user.urcrypt@gmail.com')
      : '';
    const result = await dispatch(updateUserProfile({
      google_connected: nextConnected,
      google_email: email,
    }));
    if (updateUserProfile.fulfilled.match(result)) {
      if (nextConnected) {
        toast.success('Connected to Google Account successfully!');
      } else {
        toast.info('Google account disconnected');
      }
    }
  };

  // Bank account handler
  const handleBankSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankDetails.bankName || !bankDetails.accountNumber) {
      toast.error('Please fill in bank name and account number');
      return;
    }
    const result = await dispatch(updateUserProfile({
      bank_details: bankDetails,
    }));
    if (updateUserProfile.fulfilled.match(result)) {
      setBankSaved(true);
      toast.success('Bank account details saved!');
      setTimeout(() => setBankSaved(false), 3000);
    }
  };

  // Card details handler
  const handleCardSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardDetails.cardNumber || !cardDetails.cardholderName) {
      toast.error('Please fill in card number and cardholder name');
      return;
    }
    const result = await dispatch(updateUserProfile({
      card_details: cardDetails,
    }));
    if (updateUserProfile.fulfilled.match(result)) {
      setCardSaved(true);
      toast.success('Card details saved!');
      setTimeout(() => setCardSaved(false), 3000);
    }
  };

  // Billing address handler
  const handleBillingSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!billingAddress.street || !billingAddress.city || !billingAddress.zip) {
      toast.error('Please fill in street, city, and zip code');
      return;
    }
    const result = await dispatch(updateUserProfile({
      billing_address: billingAddress,
    }));
    if (updateUserProfile.fulfilled.match(result)) {
      setBillingSaved(true);
      toast.success('Billing address saved!');
      setTimeout(() => setBillingSaved(false), 3000);
    }
  };

  const displayUser = profile ?? user;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ color: 'text.primary', fontWeight: 800, letterSpacing: '-0.5px' }}>
          Account & Settings
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
          Manage your personal details, verification, billing, payment options, and third-party links.
        </Typography>
      </Box>

      {/* Tabs Menu */}
      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        sx={{
          mb: 4,
          borderBottom: '1px solid #e2e8f0',
          '& .MuiTab-root': {
            textTransform: 'none',
            fontWeight: 600,
            fontSize: '0.95rem',
            color: '#64748b',
          },
          '& .Mui-selected': {
            color: '#84cc16 !important',
          },
          '& .MuiTabs-indicator': {
            backgroundColor: '#84cc16',
          },
        }}
      >
        <Tab icon={<Person sx={{ fontSize: 20 }} />} iconPosition="start" label="General Profile" />
        <Tab icon={<VerifiedUser sx={{ fontSize: 20 }} />} iconPosition="start" label="KYC Verification" />
        <Tab icon={<CreditCard sx={{ fontSize: 20 }} />} iconPosition="start" label="Bank & Card Details" />
        <Tab icon={<Receipt sx={{ fontSize: 20 }} />} iconPosition="start" label="Billing Address" />
        <Tab icon={<LinkIcon sx={{ fontSize: 20 }} />} iconPosition="start" label="Connected Accounts" />
      </Tabs>

      {/* ─── TAB 0: GENERAL PROFILE ───────────────────────────────────────────── */}
      {activeTab === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            {/* Profile Info */}
            <SectionCard icon={<Person />} title="Personal Information">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 4 }}>
                <Avatar
                  sx={{
                    width: 72, height: 72,
                    background: 'linear-gradient(135deg, #A4E015, #84cc16)',
                    fontSize: 28, fontWeight: 700,
                    color: '#0f172a',
                  }}
                >
                  {displayUser?.username?.[0]?.toUpperCase() ?? 'U'}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ color: '#0f172a', fontWeight: 700 }}>
                    {displayUser?.username ?? ''}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                    {displayUser?.email ?? ''}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Chip
                      label={displayUser?.email_verified ? 'Email Verified' : 'Email Unverified'}
                      size="small"
                      icon={<CheckCircle sx={{ fontSize: 12 }} />}
                      sx={{
                        background: displayUser?.email_verified ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                        color: displayUser?.email_verified ? '#10b981' : '#f59e0b',
                        border: `1px solid ${displayUser?.email_verified ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'}`,
                        fontSize: 10,
                      }}
                    />
                    {displayUser?.two_factor_enabled && (
                      <Chip
                        label="2FA Active"
                        size="small"
                        icon={<Security sx={{ fontSize: 12 }} />}
                        sx={{
                          background: 'rgba(132,204,22,0.1)',
                          color: '#65a30d',
                          border: '1px solid rgba(132,204,22,0.2)',
                          fontSize: 10,
                        }}
                      />
                    )}
                  </Box>
                </Box>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth label="First Name" value={profileForm.first_name}
                    onChange={(e) => setProfileForm({ ...profileForm, first_name: e.target.value })}
                    size="small" sx={inputSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth label="Last Name" value={profileForm.last_name}
                    onChange={(e) => setProfileForm({ ...profileForm, last_name: e.target.value })}
                    size="small" sx={inputSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth label="Phone Number" value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    size="small" sx={inputSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth label="Country" value={profileForm.country}
                    onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                    size="small" sx={inputSx}
                  />
                </Grid>
              </Grid>
              <Button
                variant="contained"
                onClick={handleSaveProfile}
                disabled={isLoading}
                startIcon={profileSaved ? <CheckCircle /> : <Save />}
                sx={{
                  mt: 3,
                  background: profileSaved
                    ? 'linear-gradient(135deg, #10b981, #059669)'
                    : 'linear-gradient(135deg, #A4E015, #84cc16)',
                  color: '#0f172a',
                  textTransform: 'none',
                  borderRadius: 2,
                  px: 3,
                  fontWeight: 600,
                  '&:hover': {
                    background: 'linear-gradient(135deg, #84cc16, #65a30d)',
                  }
                }}
              >
                {profileSaved ? 'Saved!' : isLoading ? 'Saving...' : 'Save Changes'}
              </Button>
            </SectionCard>

            {/* Change Password */}
            <SectionCard icon={<Lock />} title="Change Password">
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth type="password" label="Current Password"
                    value={passwordForm.current_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                    size="small" sx={inputSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth type="password" label="New Password"
                    value={passwordForm.new_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                    size="small" sx={inputSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth type="password" label="Confirm New Password"
                    value={passwordForm.confirm_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                    size="small" sx={inputSx}
                  />
                </Grid>
              </Grid>
              <Button
                variant="outlined"
                onClick={handleChangePassword}
                disabled={!passwordForm.current_password || !passwordForm.new_password}
                sx={{
                  mt: 3,
                  borderColor: '#84cc16',
                  color: '#65a30d',
                  textTransform: 'none',
                  borderRadius: 2,
                  fontWeight: 600,
                  '&:hover': {
                    borderColor: '#65a30d',
                    background: 'rgba(164, 224, 21, 0.08)'
                  },
                }}
              >
                Change Password
              </Button>
            </SectionCard>
          </Grid>

          {/* Right column */}
          <Grid item xs={12} md={4}>
            {/* Security Settings */}
            <SectionCard icon={<Security />} title="Security">
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {[
                  { label: 'Two-Factor Authentication', description: '2FA adds an extra layer of security', enabled: displayUser?.two_factor_enabled ?? false },
                  { label: 'Email Notifications', description: 'Get alerts for account activity', enabled: true },
                  { label: 'Login Alerts', description: 'Be notified of new sign-ins', enabled: true },
                ].map((item) => (
                  <Box
                    key={item.label}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      p: 2,
                      borderRadius: 2,
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <Box sx={{ flex: 1, pr: 1 }}>
                      <Typography variant="body2" sx={{ color: '#0f172a', fontWeight: 600 }}>
                        {item.label}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {item.description}
                      </Typography>
                    </Box>
                    <Switch
                      checked={item.enabled}
                      size="small"
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': { color: '#84cc16' },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#84cc16' },
                      }}
                    />
                  </Box>
                ))}
              </Box>
            </SectionCard>

            {/* Account Details Card */}
            <Card
              sx={{
                background: 'linear-gradient(135deg, rgba(164,224,21,0.06), rgba(132,204,22,0.03))',
                border: '1px solid rgba(164,224,21,0.15)',
                borderRadius: 3,
                p: 3,
                boxShadow: 'none',
              }}
            >
              <Typography variant="subtitle2" sx={{ color: '#65a30d', fontWeight: 700, mb: 2 }}>
                Account Details
              </Typography>
              {[
                { label: 'Username', value: displayUser?.username ?? '—' },
                { label: 'KYC Status', value: kycStatus },
                { label: 'Member Since', value: displayUser?.created_at ? new Date(displayUser.created_at).toLocaleDateString() : '—' },
              ].map(({ label, value }) => (
                <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>{label}</Typography>
                  <Typography variant="caption" sx={{ color: '#0f172a', fontWeight: 600 }}>
                    {label === 'KYC Status' ? (
                      <span style={{ color: value === 'VERIFIED' ? '#10b981' : value === 'PENDING' ? '#f59e0b' : '#ef4444' }}>
                        {value}
                      </span>
                    ) : value}
                  </Typography>
                </Box>
              ))}
            </Card>
          </Grid>
        </Grid>
      )}

      {/* ─── TAB 1: KYC VERIFICATION ─────────────────────────────────────────── */}
      {activeTab === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <SectionCard icon={<VerifiedUser />} title="Verify Identity (KYC)">
              {kycStatus === 'VERIFIED' ? (
                <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
                  Your identity has been fully verified! You now have full access to transactions, wallet transfers, and payment options.
                </Alert>
              ) : kycStatus === 'PENDING' ? (
                <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
                  Your verification documents have been submitted and are currently under review. This usually takes 1-2 business days.
                </Alert>
              ) : (
                <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                  Verify your account by uploading an official identity document (Passport, Driver's License, or National ID Card) along with details.
                </Alert>
              )}

              <Box component="form" onSubmit={handleKycSubmit}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth size="small" sx={inputSx}>
                      <InputLabel id="doc-type-label">Document Type</InputLabel>
                      <Select
                        labelId="doc-type-label"
                        value={kycDocType}
                        label="Document Type"
                        disabled={kycStatus !== 'UNVERIFIED'}
                        onChange={(e) => setKycDocType(e.target.value)}
                      >
                        <MenuItem value="passport">Passport</MenuItem>
                        <MenuItem value="national_id">National ID Card</MenuItem>
                        <MenuItem value="drivers_license">Driver's License</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Document Identification Number"
                      size="small"
                      value={kycDocNum}
                      disabled={kycStatus !== 'UNVERIFIED'}
                      onChange={(e) => setKycDocNum(e.target.value)}
                      sx={inputSx}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: '#0f172a' }}>
                      Upload Identity Document (Front / Bio Page)
                    </Typography>

                    {kycFileFront ? (
                      <Box
                        sx={{
                          p: 2,
                          border: '1px dashed #84cc16',
                          borderRadius: 2,
                          backgroundColor: '#f8fafc',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <CheckCircle sx={{ color: '#10b981' }} />
                          <Typography variant="body2" sx={{ fontWeight: 500, color: '#0f172a' }}>
                            {kycFileFront}
                          </Typography>
                        </Box>
                        {kycStatus === 'UNVERIFIED' && (
                          <Button
                            color="error"
                            size="small"
                            onClick={() => setKycFileFront(null)}
                            startIcon={<Delete />}
                            sx={{ textTransform: 'none' }}
                          >
                            Remove
                          </Button>
                        )}
                      </Box>
                    ) : (
                      <Box
                        sx={{
                          border: '2px dashed #cbd5e1',
                          borderRadius: 2,
                          p: 4,
                          textAlign: 'center',
                          cursor: 'pointer',
                          '&:hover': {
                            borderColor: '#84cc16',
                            backgroundColor: 'rgba(164, 224, 21, 0.02)',
                          },
                        }}
                        onClick={() => setKycFileFront(`${kycDocType}_front_scan.png`)}
                      >
                        <CloudUpload sx={{ fontSize: 40, color: '#94a3b8', mb: 1 }} />
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#475569' }}>
                          Drag & drop or Click to browse
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          Supports PNG, JPG or PDF up to 5MB
                        </Typography>
                      </Box>
                    )}
                  </Grid>
                </Grid>

                {kycStatus === 'UNVERIFIED' && (
                  <Button
                    type="submit"
                    variant="contained"
                    sx={{
                      mt: 4,
                      background: 'linear-gradient(135deg, #A4E015, #84cc16)',
                      color: '#0f172a',
                      fontWeight: 600,
                      borderRadius: 2,
                      px: 4,
                      py: 1.2,
                      textTransform: 'none',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #84cc16, #65a30d)',
                      }
                    }}
                  >
                    Submit Verification
                  </Button>
                )}
              </Box>
            </SectionCard>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ p: 3, border: '1px solid #e2e8f0', borderRadius: 3, boxShadow: 'none' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5, color: '#0f172a' }}>
                Why Verify Identity?
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.6 }}>
                Under international regulations, identity verification is necessary to prevent money laundering and secure financial operations on cryptocurrency networks.
              </Typography>
              <Box sx={{ pl: 2 }}>
                {[
                  'Daily purchase limit increased to $50,000',
                  'Instant bank wires deposits enabled',
                  'Debit/Credit card processing unlocked',
                  'UrCrypt yield earning products accessible',
                ].map((txt) => (
                  <Box key={txt} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <CheckCircle sx={{ color: '#84cc16', fontSize: 16 }} />
                    <Typography variant="caption" sx={{ color: 'text.primary', fontWeight: 500 }}>
                      {txt}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* ─── TAB 2: BANK & CARD DETAILS ─────────────────────────────────────── */}
      {activeTab === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            {/* Credit Cards details */}
            <SectionCard icon={<CreditCard />} title="Linked Payment Cards">
              {/* Virtual Credit Card Display */}
              <Box
                sx={{
                  background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                  borderRadius: 4,
                  p: 3,
                  color: '#ffffff',
                  position: 'relative',
                  width: '100%',
                  maxWidth: 340,
                  height: 200,
                  mb: 3,
                  boxShadow: '0 8px 30px rgba(0, 0, 0, 0.1)',
                  border: '1px solid rgba(164, 224, 21, 0.2)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  mx: 'auto',
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontSize: 9 }}>
                      UrCrypt Premium Card
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: 1.5, color: '#A4E015' }}>
                      VISA
                    </Typography>
                  </Box>
                  <CreditCard sx={{ fontSize: 32, color: 'rgba(255,255,255,0.8)' }} />
                </Box>

                <Typography variant="h5" sx={{ fontFamily: "'Fira Code', monospace", letterSpacing: 3, my: 1, fontSize: '1.2rem', textAlign: 'center' }}>
                  {cardDetails.cardNumber || '•••• •••• •••• ••••'}
                </Typography>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontSize: 9 }}>
                      Card Holder
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, fontSize: 12 }}>
                      {cardDetails.cardholderName || 'CARDHOLDER NAME'}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontSize: 9 }}>
                      Expires
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 12 }}>
                      {cardDetails.expiryDate || 'MM/YY'}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Box component="form" onSubmit={handleCardSave}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Cardholder Name"
                      size="small"
                      placeholder="e.g. John Doe"
                      value={cardDetails.cardholderName}
                      onChange={(e) => setCardDetails({ ...cardDetails, cardholderName: e.target.value })}
                      sx={inputSx}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Card Number"
                      size="small"
                      placeholder="4111 2222 3333 4444"
                      value={cardDetails.cardNumber}
                      onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })}
                      sx={inputSx}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Expiry Date"
                      size="small"
                      placeholder="MM/YY"
                      value={cardDetails.expiryDate}
                      onChange={(e) => setCardDetails({ ...cardDetails, expiryDate: e.target.value })}
                      sx={inputSx}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="CVV"
                      size="small"
                      placeholder="123"
                      type="password"
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                      sx={inputSx}
                    />
                  </Grid>
                </Grid>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={cardSaved ? <CheckCircle /> : <Save />}
                  sx={{
                    mt: 3,
                    background: cardSaved ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #A4E015, #84cc16)',
                    color: '#0f172a',
                    fontWeight: 600,
                    borderRadius: 2,
                    textTransform: 'none',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #84cc16, #65a30d)',
                    }
                  }}
                >
                  {cardSaved ? 'Saved!' : 'Save Card Details'}
                </Button>
              </Box>
            </SectionCard>
          </Grid>

          <Grid item xs={12} md={6}>
            {/* Bank details */}
            <SectionCard icon={<AccountBalance />} title="Bank Details (Wire Transfer)">
              <Box component="form" onSubmit={handleBankSave}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Bank Name"
                      size="small"
                      placeholder="e.g. Chase Bank"
                      value={bankDetails.bankName}
                      onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                      sx={inputSx}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Account Holder Name"
                      size="small"
                      value={bankDetails.holderName}
                      onChange={(e) => setBankDetails({ ...bankDetails, holderName: e.target.value })}
                      sx={inputSx}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Account Number / IBAN"
                      size="small"
                      value={bankDetails.accountNumber}
                      onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                      sx={inputSx}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Routing Number / SWIFT"
                      size="small"
                      value={bankDetails.routingNumber}
                      onChange={(e) => setBankDetails({ ...bankDetails, routingNumber: e.target.value })}
                      sx={inputSx}
                    />
                  </Grid>
                </Grid>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={bankSaved ? <CheckCircle /> : <Save />}
                  sx={{
                    mt: 3,
                    background: bankSaved ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #A4E015, #84cc16)',
                    color: '#0f172a',
                    fontWeight: 600,
                    borderRadius: 2,
                    textTransform: 'none',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #84cc16, #65a30d)',
                    }
                  }}
                >
                  {bankSaved ? 'Saved!' : 'Save Bank Account'}
                </Button>
              </Box>
            </SectionCard>
          </Grid>
        </Grid>
      )}

      {/* ─── TAB 3: BILLING INFO ────────────────────────────────────────────── */}
      {activeTab === 3 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <SectionCard icon={<Receipt />} title="Billing Address">
              <Box component="form" onSubmit={handleBillingSave}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Street Address"
                      size="small"
                      placeholder="123 Main St"
                      value={billingAddress.street}
                      onChange={(e) => setBillingAddress({ ...billingAddress, street: e.target.value })}
                      sx={inputSx}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Apartment, suite, unit, etc. (optional)"
                      size="small"
                      placeholder="Apt 4B"
                      value={billingAddress.apartment}
                      onChange={(e) => setBillingAddress({ ...billingAddress, apartment: e.target.value })}
                      sx={inputSx}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="City"
                      size="small"
                      value={billingAddress.city}
                      onChange={(e) => setBillingAddress({ ...billingAddress, city: e.target.value })}
                      sx={inputSx}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="State / Province / Region"
                      size="small"
                      value={billingAddress.state}
                      onChange={(e) => setBillingAddress({ ...billingAddress, state: e.target.value })}
                      sx={inputSx}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="ZIP / Postal Code"
                      size="small"
                      value={billingAddress.zip}
                      onChange={(e) => setBillingAddress({ ...billingAddress, zip: e.target.value })}
                      sx={inputSx}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Country"
                      size="small"
                      value={billingAddress.country}
                      onChange={(e) => setBillingAddress({ ...billingAddress, country: e.target.value })}
                      sx={inputSx}
                    />
                  </Grid>
                </Grid>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={billingSaved ? <CheckCircle /> : <Save />}
                  sx={{
                    mt: 3,
                    background: billingSaved ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #A4E015, #84cc16)',
                    color: '#0f172a',
                    fontWeight: 600,
                    borderRadius: 2,
                    textTransform: 'none',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #84cc16, #65a30d)',
                    }
                  }}
                >
                  {billingSaved ? 'Saved!' : 'Save Billing Address'}
                </Button>
              </Box>
            </SectionCard>
          </Grid>
        </Grid>
      )}

      {/* ─── TAB 4: CONNECTED ACCOUNTS ──────────────────────────────────────── */}
      {activeTab === 4 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <SectionCard icon={<LinkIcon />} title="Linked Platforms">
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
                Connect third-party platforms to simplify login processes, imports, and integrations.
              </Typography>

              {/* Google Integration */}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  p: 3,
                  border: '1px solid #e2e8f0',
                  borderRadius: 3,
                  mb: 2,
                  backgroundColor: '#ffffff',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      backgroundColor: '#f8fafc',
                      display: 'flex',
                      alignItems: 'center',
                      border: '1px solid #e2e8f0'
                    }}
                  >
                    <GoogleIcon />
                  </Box>
                  <Box>
                    <Typography variant="body1" sx={{ fontWeight: 700, color: '#0f172a' }}>
                      Google Account
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {googleConnected ? `Linked as ${googleEmail}` : 'Connect your account for rapid sign-in'}
                    </Typography>
                  </Box>
                </Box>
                <Button
                  variant={googleConnected ? 'outlined' : 'contained'}
                  color={googleConnected ? 'error' : 'primary'}
                  onClick={handleGoogleConnect}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: 2,
                    px: 3,
                    backgroundColor: googleConnected ? 'transparent' : '#A4E015',
                    color: googleConnected ? '#ef4444' : '#0f172a',
                    borderColor: googleConnected ? '#ef4444' : 'transparent',
                    '&:hover': {
                      backgroundColor: googleConnected ? 'rgba(239, 68, 68, 0.08)' : '#84cc16',
                      borderColor: googleConnected ? '#ef4444' : 'transparent',
                    }
                  }}
                >
                  {googleConnected ? 'Disconnect' : 'Connect'}
                </Button>
              </Box>

              {/* GitHub Connection (Dummy) */}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  p: 3,
                  border: '1px solid #e2e8f0',
                  borderRadius: 3,
                  backgroundColor: '#ffffff',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      backgroundColor: '#f8fafc',
                      display: 'flex',
                      alignItems: 'center',
                      border: '1px solid #e2e8f0'
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
                      <path fill="#24292e" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
                    </svg>
                  </Box>
                  <Box>
                    <Typography variant="body1" sx={{ fontWeight: 700, color: '#0f172a' }}>
                      GitHub Integration
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Link your account to sync repository metadata
                    </Typography>
                  </Box>
                </Box>
                <Button
                  variant="contained"
                  disabled
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: 2,
                    px: 3,
                  }}
                >
                  Connect
                </Button>
              </Box>
            </SectionCard>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default Profile;
