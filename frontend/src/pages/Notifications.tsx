import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Card, Button, Chip, IconButton, Tooltip, Divider, Skeleton,
} from '@mui/material';
import {
  Notifications as NotificationsIcon, DoneAll, Circle,
  Security, SwapHoriz, ShowChart, Person,
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';

import type { AppDispatch, RootState } from '../store';
import {
  getNotifications, markNotificationAsRead, markAllNotificationsAsRead,
} from '../store/slices/userSlice';

const TYPE_ICONS: Record<string, React.ReactNode> = {
  SECURITY: <Security sx={{ fontSize: 16 }} />,
  TRANSACTION: <SwapHoriz sx={{ fontSize: 16 }} />,
  MARKET: <ShowChart sx={{ fontSize: 16 }} />,
  ACCOUNT: <Person sx={{ fontSize: 16 }} />,
  INFO: <NotificationsIcon sx={{ fontSize: 16 }} />,
};

const TYPE_COLORS: Record<string, string> = {
  SECURITY: '#ef4444',
  TRANSACTION: '#10b981',
  MARKET: '#6366f1',
  ACCOUNT: '#f59e0b',
  INFO: '#3b82f6',
};

const Notifications: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { notifications, unreadCount, isLoading } = useSelector((s: RootState) => s.user);

  useEffect(() => {
    dispatch(getNotifications({}));
  }, [dispatch]);

  const handleMarkRead = (id: string) => {
    dispatch(markNotificationAsRead(id));
  };

  const handleMarkAllRead = () => {
    dispatch(markAllNotificationsAsRead());
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ color: '#f1f5f9', fontWeight: 800, letterSpacing: '-0.5px' }}>
            Notifications
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(148,163,184,0.7)', mt: 0.5 }}>
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
          </Typography>
        </Box>
        {unreadCount > 0 && (
          <Button
            startIcon={<DoneAll />}
            onClick={handleMarkAllRead}
            sx={{
              color: '#a78bfa',
              textTransform: 'none',
              borderRadius: 2,
              border: '1px solid rgba(99,102,241,0.3)',
              '&:hover': { background: 'rgba(99,102,241,0.08)' },
            }}
          >
            Mark all as read
          </Button>
        )}
      </Box>

      <Card
        sx={{
          background: 'linear-gradient(135deg, #1e293b, #1a1f35)',
          border: '1px solid rgba(99,102,241,0.15)',
          borderRadius: 3,
        }}
      >
        {isLoading && notifications.length === 0 ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Box key={i} sx={{ p: 2.5, borderBottom: '1px solid rgba(99,102,241,0.06)' }}>
              <Skeleton variant="rounded" height={56} sx={{ borderRadius: 2 }} />
            </Box>
          ))
        ) : notifications.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 10 }}>
            <NotificationsIcon sx={{ fontSize: 72, color: 'rgba(99,102,241,0.3)', mb: 2 }} />
            <Typography variant="h6" sx={{ color: 'rgba(148,163,184,0.5)' }}>
              No notifications yet
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(148,163,184,0.3)', mt: 1 }}>
              You'll see account alerts, transaction confirmations, and price alerts here
            </Typography>
          </Box>
        ) : (
          notifications.map((n: any, idx: number) => {
            const color = TYPE_COLORS[n.type] ?? '#6366f1';
            const icon = TYPE_ICONS[n.type] ?? TYPE_ICONS.INFO;
            return (
              <React.Fragment key={n.id}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 2,
                    p: 2.5,
                    background: !n.read ? 'rgba(99,102,241,0.04)' : 'transparent',
                    transition: 'background 0.2s',
                    '&:hover': { background: 'rgba(99,102,241,0.06)' },
                  }}
                >
                  {/* Icon */}
                  <Box
                    sx={{
                      width: 40, height: 40, borderRadius: '12px', flexShrink: 0,
                      background: `${color}15`,
                      border: `1px solid ${color}30`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color,
                    }}
                  >
                    {icon}
                  </Box>

                  {/* Content */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      {!n.read && (
                        <Circle sx={{ fontSize: 8, color: '#6366f1', flexShrink: 0 }} />
                      )}
                      <Typography variant="body2" sx={{ color: '#f1f5f9', fontWeight: n.read ? 400 : 700 }}>
                        {n.title}
                      </Typography>
                      <Chip
                        label={n.type}
                        size="small"
                        sx={{
                          ml: 'auto',
                          fontSize: 10,
                          height: 20,
                          background: `${color}10`,
                          color,
                          border: `1px solid ${color}25`,
                          flexShrink: 0,
                        }}
                      />
                    </Box>
                    <Typography variant="caption" sx={{ color: 'rgba(148,163,184,0.6)', display: 'block', mb: 0.5 }}>
                      {n.message}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(148,163,184,0.4)' }}>
                      {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                    </Typography>
                  </Box>

                  {/* Mark read button */}
                  {!n.read && (
                    <Tooltip title="Mark as read">
                      <IconButton
                        size="small"
                        onClick={() => handleMarkRead(n.id)}
                        sx={{ color: '#6366f1', flexShrink: 0 }}
                      >
                        <DoneAll fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
                {idx < notifications.length - 1 && (
                  <Divider sx={{ borderColor: 'rgba(99,102,241,0.06)' }} />
                )}
              </React.Fragment>
            );
          })
        )}
      </Card>
    </Box>
  );
};

export default Notifications;
