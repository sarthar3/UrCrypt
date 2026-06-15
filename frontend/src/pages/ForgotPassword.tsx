import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Paper, TextField, Button, Typography,
  Alert, CircularProgress, InputAdornment,
} from '@mui/material';
import { Email, ArrowBack, CheckCircle } from '@mui/icons-material';
import { requestPasswordReset } from '../store/slices/authSlice';
import type { AppDispatch, RootState } from '../store';
import logoImg from '../logo.png';

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((s: RootState) => s.auth);

  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await dispatch(requestPasswordReset(email));
    if (requestPasswordReset.fulfilled.match(result)) {
      setSubmitted(true);
    }
  };

  return (
    <Box
      className="auth-bg"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Paper
        sx={{
          p: 5,
          width: '100%',
          maxWidth: 420,
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 4,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
        }}
        elevation={0}
      >
        {/* Logo */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box
            component="img"
            src={logoImg}
            alt="UrCrypt Logo"
            sx={{
              width: 64,
              height: 64,
              mb: 1.5,
              borderRadius: '16px',
              boxShadow: '0 4px 15px rgba(164, 224, 21, 0.2)',
            }}
          />
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              fontFamily: "'Pacifico', 'Caveat', 'Dancing Script', cursive",
              background: 'linear-gradient(135deg, #84cc16, #0f172a)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '0.5px',
              mb: 1,
              pb: 1,
              px: 2,
              lineHeight: 1.6,
            }}
          >
            UrCrypt
          </Typography>
          <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 700 }}>
            Forgot Password
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Enter your email and we'll send a reset link
          </Typography>
        </Box>

        {submitted ? (
          <Box sx={{ textAlign: 'center' }}>
            <CheckCircle sx={{ fontSize: 64, color: '#10b981', mb: 2 }} />
            <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 800, mb: 1 }}>
              Email Sent!
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
              If an account exists for <strong style={{ color: '#65a30d' }}>{email}</strong>,
              you'll receive a password reset link shortly.
            </Typography>
            <Button
              fullWidth
              variant="contained"
              onClick={() => navigate('/login')}
              sx={{
                background: 'linear-gradient(135deg, #A4E015, #84cc16)',
                color: '#0f172a',
                textTransform: 'none',
                borderRadius: 2,
                py: 1.3,
                fontWeight: 700,
                '&:hover': {
                  background: 'linear-gradient(135deg, #84cc16, #65a30d)',
                },
              }}
            >
              Back to Login
            </Button>
          </Box>
        ) : (
          <>
            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>
            )}
            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                required
                sx={{ mb: 3 }}
                InputLabelProps={{ sx: { color: 'text.secondary' } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email sx={{ color: 'text.secondary', fontSize: 18 }} />
                    </InputAdornment>
                  ),
                  sx: { color: 'text.primary' },
                }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={isLoading || !email}
                startIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : null}
                sx={{
                  background: 'linear-gradient(135deg, #A4E015, #84cc16)',
                  color: '#0f172a',
                  textTransform: 'none',
                  borderRadius: 2,
                  py: 1.3,
                  fontWeight: 700,
                  fontSize: 15,
                  mb: 2,
                  boxShadow: '0 4px 15px rgba(164, 224, 21, 0.35)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #84cc16, #65a30d)',
                  },
                }}
              >
                {isLoading ? 'Sending...' : 'Send Reset Link'}
              </Button>
            </form>
            <Box sx={{ textAlign: 'center' }}>
              <Link to="/login" style={{ textDecoration: 'none' }}>
                <Button
                  startIcon={<ArrowBack sx={{ fontSize: 16 }} />}
                  sx={{ color: '#65a30d', textTransform: 'none', fontSize: 13, fontWeight: 600 }}
                >
                  Back to Login
                </Button>
              </Link>
            </Box>
          </>
        )}
      </Paper>
    </Box>
  );
};

export default ForgotPassword;
