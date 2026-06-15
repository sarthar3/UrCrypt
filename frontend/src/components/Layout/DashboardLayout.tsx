import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  AppBar, Toolbar, Typography, IconButton, Avatar, Tooltip,
  Divider, useTheme, useMediaQuery,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  AccountBalanceWallet as WalletIcon,
  ShowChart as MarketIcon,
  SwapHoriz as TradeIcon,
  PieChart as PortfolioIcon,
  Person as ProfileIcon,
  Logout as LogoutIcon,
  Menu as MenuIcon,
  ChevronLeft as ChevronLeftIcon,
} from '@mui/icons-material';
import { logout } from '../../store/slices/authSlice';
import { getUserProfile } from '../../store/slices/userSlice';
import type { AppDispatch, RootState } from '../../store';
import logoImg from '../../logo.png';

const DRAWER_WIDTH = 240;
const DRAWER_COLLAPSED = 72;

const NAV_ITEMS = [
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  { label: 'Wallet', icon: <WalletIcon />, path: '/wallet' },
  { label: 'Market', icon: <MarketIcon />, path: '/market' },
  { label: 'Trading', icon: <TradeIcon />, path: '/trading' },
  { label: 'Portfolio', icon: <PortfolioIcon />, path: '/portfolio' },
];

const BOTTOM_ITEMS = [
  { label: 'Profile', icon: <ProfileIcon />, path: '/profile' },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [drawerOpen, setDrawerOpen] = useState(!isMobile);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { user } = useSelector((state: RootState) => state.auth);
  const { profile } = useSelector((state: RootState) => state.user);

  useEffect(() => {
    dispatch(getUserProfile());
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleNavClick = (path: string) => {
    navigate(path);
    if (isMobile) setMobileOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  const displayName = profile?.first_name
    ? `${profile.first_name} ${profile.last_name ?? ''}`.trim()
    : (user?.username ?? 'User');

  const avatarChar = profile?.first_name
    ? profile.first_name[0].toUpperCase()
    : (user?.username?.[0]?.toUpperCase() ?? 'U');

  const drawerContent = (collapsed: boolean) => (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#ffffff',
        borderRight: '1px solid #e2e8f0',
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          p: collapsed ? 1.5 : '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          minHeight: 64,
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        {collapsed ? (
          <Box
            component="img"
            src={logoImg}
            alt="UrCrypt Logo"
            sx={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              flexShrink: 0,
              boxShadow: '0 0 15px rgba(164, 224, 21, 0.3)',
            }}
          />
        ) : (
          <Typography
            variant="h5"
            sx={{
              fontWeight: 800,
              fontFamily: "'Pacifico', 'Caveat', 'Dancing Script', cursive",
              background: 'linear-gradient(135deg, #84cc16, #0f172a)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '0.5px',
              pb: 1,
              px: 2,
              lineHeight: 1.6,
              textAlign: 'center',
            }}
          >
            UrCrypt
          </Typography>
        )}
      </Box>

      {/* Nav items */}
      <List sx={{ flex: 1, px: 1, py: 2 }}>
        {NAV_ITEMS.map((item) => (
          <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
            <Tooltip title={collapsed ? item.label : ''} placement="right">
              <ListItemButton
                onClick={() => handleNavClick(item.path)}
                sx={{
                  borderRadius: '10px',
                  minHeight: 44,
                  px: collapsed ? 1.5 : 2,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  background: isActive(item.path)
                    ? '#A4E015'
                    : 'transparent',
                  border: '1px solid transparent',
                  '&:hover': {
                    background: 'rgba(164, 224, 21, 0.1)',
                    border: '1px solid rgba(164, 224, 21, 0.15)',
                  },
                  transition: 'all 0.2s',
                }}
              >
                <ListItemIcon
                  sx={{
                    color: isActive(item.path) ? '#0f172a' : '#64748b',
                    minWidth: collapsed ? 0 : 40,
                    justifyContent: 'center',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {!collapsed && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontSize: 14,
                      fontWeight: isActive(item.path) ? 700 : 500,
                      color: isActive(item.path) ? '#0f172a' : '#64748b',
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem>
        ))}
      </List>

      {/* Bottom items */}
      <Divider sx={{ borderColor: '#e2e8f0', mx: 2 }} />
      <List sx={{ px: 1, py: 1 }}>
        {BOTTOM_ITEMS.map((item) => (
          <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
            <Tooltip title={collapsed ? item.label : ''} placement="right">
              <ListItemButton
                onClick={() => handleNavClick(item.path)}
                sx={{
                  borderRadius: '10px',
                  minHeight: 44,
                  px: collapsed ? 1.5 : 2,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  background: isActive(item.path)
                    ? '#A4E015'
                    : 'transparent',
                  '&:hover': { background: 'rgba(164, 224, 21, 0.1)' },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: isActive(item.path) ? '#0f172a' : '#64748b',
                    minWidth: collapsed ? 0 : 40,
                    justifyContent: 'center',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {!collapsed && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontSize: 14,
                      fontWeight: isActive(item.path) ? 700 : 500,
                      color: isActive(item.path) ? '#0f172a' : '#64748b',
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem>
        ))}

        {/* Logout */}
        <ListItem disablePadding>
          <Tooltip title={collapsed ? 'Logout' : ''} placement="right">
            <ListItemButton
              onClick={handleLogout}
              sx={{
                borderRadius: '10px',
                minHeight: 44,
                px: collapsed ? 1.5 : 2,
                justifyContent: collapsed ? 'center' : 'flex-start',
                '&:hover': { background: 'rgba(239,68,68,0.1)' },
              }}
            >
              <ListItemIcon
                sx={{
                  color: 'rgba(239,68,68,0.7)',
                  minWidth: collapsed ? 0 : 40,
                  justifyContent: 'center',
                }}
              >
                <LogoutIcon />
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary="Logout"
                  primaryTypographyProps={{
                    fontSize: 14,
                    color: 'rgba(239,68,68,0.8)',
                  }}
                />
              )}
            </ListItemButton>
          </Tooltip>
        </ListItem>
      </List>

      {/* User info */}
      {!collapsed && (
        <Box
          sx={{
            p: 2,
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <Avatar
            sx={{
              width: 36,
              height: 36,
              background: 'linear-gradient(135deg, #A4E015, #84cc16)',
              fontSize: 14,
              fontWeight: 700,
              color: '#0f172a',
            }}
          >
            {avatarChar}
          </Avatar>
          <Box sx={{ overflow: 'hidden' }}>
            <Typography
              variant="caption"
              sx={{ color: '#0f172a', fontWeight: 600, display: 'block', lineHeight: 1.2 }}
            >
              {displayName}
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: '#64748b', fontSize: 11, display: 'block' }}
              noWrap
            >
              {user?.email ?? ''}
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );

  const collapsed = !isMobile && !drawerOpen;
  const drawerWidth = isMobile ? DRAWER_WIDTH : collapsed ? DRAWER_COLLAPSED : DRAWER_WIDTH;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8fafc' }}>
      {/* Desktop Drawer */}
      {!isMobile && (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              border: 'none',
              transition: 'width 0.25s ease',
              overflowX: 'hidden',
            },
          }}
        >
          {drawerContent(collapsed)}
        </Drawer>
      )}

      {/* Mobile Drawer */}
      {isMobile && (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none' },
          }}
        >
          {drawerContent(false)}
        </Drawer>
      )}

      {/* Main content */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top AppBar */}
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <Toolbar sx={{ gap: 1 }}>
            <IconButton
              onClick={() => isMobile ? setMobileOpen(!mobileOpen) : setDrawerOpen(!drawerOpen)}
              sx={{ color: '#64748b' }}
            >
              {(!isMobile && drawerOpen) ? <ChevronLeftIcon /> : <MenuIcon />}
            </IconButton>

            <Box sx={{ flex: 1 }} />

            <Tooltip title="Profile">
              <IconButton onClick={() => navigate('/profile')}>
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    background: 'linear-gradient(135deg, #A4E015, #84cc16)',
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#0f172a',
                  }}
                >
                  {avatarChar}
                </Avatar>
              </IconButton>
            </Tooltip>
          </Toolbar>
        </AppBar>

        {/* Page content */}
        <Box
          component="main"
          sx={{
            flex: 1,
            p: { xs: 2, md: 3 },
            overflow: 'auto',
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardLayout;
