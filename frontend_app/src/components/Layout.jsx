import React, { useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Chip,
  useMediaQuery,
  useTheme,
  Container,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import CardMembershipIcon from '@mui/icons-material/CardMembership';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import ChatIcon from '@mui/icons-material/Chat';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import SecurityIcon from '@mui/icons-material/Security';
import AssessmentIcon from '@mui/icons-material/Assessment';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CategoryIcon from '@mui/icons-material/Category';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import NotificationBell from './NotificationBell';
import { useAuth } from '../context/AuthContext';

const DRAWER_WIDTH = 270;
const CURRENT_YEAR = new Date().getFullYear();

export default function Layout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleProfileMenuClose();
    await logout();
    navigate('/login');
  };

  // Role Theme Color Definitions
  const getRoleTheme = () => {
    if (role === 'admin') {
      return {
        label: 'ADMINISTRATOR',
        gradient: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
        accentColor: '#dc2626',
        bgSubtle: 'rgba(220, 38, 38, 0.08)',
      };
    } else if (role === 'trainer') {
      return {
        label: 'COACH TRAINER',
        gradient: 'linear-gradient(135deg, #059669 0%, #065f46 100%)',
        accentColor: '#059669',
        bgSubtle: 'rgba(5, 150, 105, 0.08)',
      };
    } else {
      return {
        label: 'FITNESS MEMBER',
        gradient: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
        accentColor: '#2563eb',
        bgSubtle: 'rgba(37, 99, 235, 0.08)',
      };
    }
  };

  const roleTheme = getRoleTheme();

  // Navigation Items per Role
  const getNavItems = () => {
    if (role === 'admin') {
      return [
        { title: 'Operations Dashboard', path: '/admin/dashboard', icon: <DashboardIcon /> },
        { title: 'User & Member Control', path: '/admin/users', icon: <PeopleAltIcon /> },
        { title: 'Membership Packages', path: '/admin/plans', icon: <CardMembershipIcon /> },
        { title: 'Classes & Schedules', path: '/admin/classes', icon: <CategoryIcon /> },
        { title: 'Financials & Revenue', path: '/admin/financials', icon: <ReceiptLongIcon /> },
        { title: 'Fraud & Audit Logs', path: '/admin/fraud-audit', icon: <SecurityIcon /> },
        { title: 'System Analytics & Export', path: '/admin/reports', icon: <AssessmentIcon /> },
        { title: 'Disputes & Inquiries', path: '/disputes', icon: <ReportProblemIcon /> },
      ];
    } else if (role === 'trainer') {
      return [
        { title: 'Trainer Dashboard', path: '/trainer/dashboard', icon: <DashboardIcon /> },
        { title: 'Assigned Clients', path: '/trainer/members', icon: <PeopleAltIcon /> },
        { title: 'Workout Plan Builder', path: '/trainer/workout-builder', icon: <AssignmentIcon /> },
        { title: 'Class Attendance Log', path: '/trainer/attendance', icon: <HowToRegIcon /> },
        { title: 'Direct Member Chat', path: '/messages', icon: <ChatIcon /> },
        { title: 'My Trainer Profile', path: '/profile', icon: <AccountCircleIcon /> },
      ];
    } else {
      return [
        { title: 'Member Dashboard', path: '/member/dashboard', icon: <DashboardIcon /> },
        { title: 'Membership & Plans', path: '/member/memberships', icon: <CardMembershipIcon /> },
        { title: 'Classes & Bookings', path: '/member/classes', icon: <EventAvailableIcon /> },
        { title: 'My Workout Plans', path: '/member/workouts', icon: <FitnessCenterIcon /> },
        { title: 'Fitness Metrics & BMI', path: '/member/progress', icon: <ShowChartIcon /> },
        { title: 'Invoices & Receipts', path: '/member/payments', icon: <ReceiptLongIcon /> },
        { title: 'Coach Messages', path: '/messages', icon: <ChatIcon /> },
        { title: 'Disputes & Support', path: '/disputes', icon: <ReportProblemIcon /> },
        { title: 'My Profile', path: '/profile', icon: <AccountCircleIcon /> },
      ];
    }
  };

  const navItems = getNavItems();
  const currentNav = navItems.find((n) => n.path === location.pathname);

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', bgcolor: '#ffffff' }}>
      {/* Brand Header */}
      <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2.5,
            background: roleTheme.gradient,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            boxShadow: `0 4px 14px ${roleTheme.accentColor}40`,
          }}
        >
          <FitnessCenterIcon fontSize="medium" />
        </Box>
        <Box>
          <Typography variant="h6" fontWeight={800} sx={{ lineHeight: 1.1, color: '#0f172a' }}>
            FitCore Gym
          </Typography>
          <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600, letterSpacing: 0.5 }}>
            MANAGEMENT SYSTEM
          </Typography>
        </Box>
      </Box>

      {/* Role Indicator Banner */}
      <Box sx={{ px: 2.5, py: 0.5 }}>
        <Box
          sx={{
            p: 1.2,
            borderRadius: 2,
            background: roleTheme.gradient,
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: 0.8, fontSize: '0.72rem' }}>
            {roleTheme.label}
          </Typography>
          <Chip
            label={user?.status ? user.status.toUpperCase() : 'ACTIVE'}
            size="small"
            sx={{
              height: 18,
              fontSize: '0.62rem',
              fontWeight: 800,
              bgcolor: 'rgba(255, 255, 255, 0.25)',
              color: '#ffffff',
            }}
          />
        </Box>
      </Box>

      <Divider sx={{ my: 1.5, borderColor: '#f1f5f9' }} />

      {/* Navigation List */}
      <List sx={{ px: 1.5, flexGrow: 1, overflowY: 'auto' }}>
        {navItems.map((item) => {
          const isSelected = location.pathname === item.path;
          return (
            <ListItem key={item.title} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => {
                  navigate(item.path);
                  if (isMobile) setMobileOpen(false);
                }}
                sx={{
                  borderRadius: 2,
                  py: 1.1,
                  px: 1.5,
                  bgcolor: isSelected ? roleTheme.bgSubtle : 'transparent',
                  color: isSelected ? roleTheme.accentColor : '#475569',
                  fontWeight: isSelected ? 700 : 500,
                  borderLeft: isSelected ? `3px solid ${roleTheme.accentColor}` : '3px solid transparent',
                  '&:hover': {
                    bgcolor: isSelected ? roleTheme.bgSubtle : '#f8fafc',
                    color: roleTheme.accentColor,
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 36,
                    color: isSelected ? roleTheme.accentColor : '#64748b',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    fontSize: '0.86rem',
                    fontWeight: isSelected ? 700 : 500,
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ my: 1, borderColor: '#f1f5f9' }} />

      {/* Public Home Quick Link */}
      <Box sx={{ px: 2, pb: 1 }}>
        <ListItemButton
          onClick={() => navigate('/')}
          sx={{
            borderRadius: 2,
            py: 0.8,
            px: 1.5,
            color: '#64748b',
            '&:hover': { bgcolor: '#f1f5f9', color: '#0f172a' },
          }}
        >
          <ListItemIcon sx={{ minWidth: 32, color: 'inherit' }}>
            <OpenInNewIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Public Landing Page"
            primaryTypographyProps={{ fontSize: '0.8rem', fontWeight: 600 }}
          />
        </ListItemButton>
      </Box>

      {/* User Info Bar at Bottom of Sidebar */}
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5, bgcolor: '#f8fafc', m: 1.5, borderRadius: 2.5, border: '1px solid #e2e8f0' }}>
        <Avatar
          sx={{ width: 38, height: 38, background: roleTheme.gradient, fontWeight: 700, fontSize: '0.95rem' }}
          src={user?.avatar ? `/storage/${user.avatar}` : undefined}
        >
          {user?.name?.charAt(0) || 'U'}
        </Avatar>
        <Box sx={{ overflow: 'hidden', flexGrow: 1 }}>
          <Typography variant="body2" fontWeight={700} noWrap sx={{ color: '#0f172a' }}>
            {user?.name || 'User'}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap display="block">
            {user?.email || ''}
          </Typography>
        </Box>
        <IconButton size="small" onClick={handleLogout} title="Log Out" sx={{ color: '#ef4444' }}>
          <ExitToAppIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8fafc', flexDirection: 'column' }}>
      {/* Top Application Header Bar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          bgcolor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid #e2e8f0',
          color: '#0f172a',
          zIndex: (t) => t.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between', minHeight: { xs: 56, sm: 64 }, px: { xs: 2, sm: 3 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ display: { md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>

            <Box>
              <Typography variant="subtitle1" fontWeight={800} sx={{ color: '#0f172a', lineHeight: 1.2 }}>
                {currentNav?.title || 'FitCore Platform'}
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748b', display: { xs: 'none', sm: 'block' } }}>
                Active Session: <strong>{user?.name}</strong> • Role: <strong>{roleTheme.label}</strong>
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {/* Notification Dropdown with live badge */}
            <NotificationBell />

            {/* User Profile Menu Avatar */}
            <IconButton
              onClick={handleProfileMenuOpen}
              sx={{
                p: 0.5,
                border: `2px solid ${roleTheme.accentColor}30`,
                transition: 'all 0.2s',
                '&:hover': { borderColor: roleTheme.accentColor },
              }}
            >
              <Avatar
                sx={{ width: 34, height: 34, background: roleTheme.gradient, fontSize: '0.85rem', fontWeight: 700 }}
                src={user?.avatar ? `/storage/${user.avatar}` : undefined}
              >
                {user?.name?.charAt(0) || 'U'}
              </Avatar>
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleProfileMenuClose}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{
                sx: {
                  width: 230,
                  mt: 1.5,
                  borderRadius: 3,
                  boxShadow: '0 12px 30px rgba(0,0,0,0.12)',
                  border: '1px solid #e2e8f0',
                },
              }}
            >
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography variant="subtitle2" fontWeight={800} noWrap>
                  {user?.name}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap display="block">
                  {user?.email}
                </Typography>
                <Chip
                  label={roleTheme.label}
                  size="small"
                  sx={{
                    mt: 1,
                    height: 20,
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    bgcolor: roleTheme.bgSubtle,
                    color: roleTheme.accentColor,
                  }}
                />
              </Box>
              <Divider />
              <MenuItem onClick={() => { handleProfileMenuClose(); navigate('/profile'); }} sx={{ py: 1 }}>
                <ListItemIcon><AccountCircleIcon fontSize="small" /></ListItemIcon>
                My Account Profile
              </MenuItem>
              <MenuItem onClick={() => { handleProfileMenuClose(); navigate('/disputes'); }} sx={{ py: 1 }}>
                <ListItemIcon><ReportProblemIcon fontSize="small" /></ListItemIcon>
                Support & Inquiries
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ color: 'error.main', py: 1 }}>
                <ListItemIcon><ExitToAppIcon fontSize="small" color="error" /></ListItemIcon>
                Sign Out
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Sidebar Navigation Drawers */}
      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, borderRight: '1px solid #e2e8f0' },
          }}
        >
          {drawerContent}
        </Drawer>

        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, borderRight: '1px solid #e2e8f0' },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main Workspace Area with Unified Professional Layout & Footer */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          mt: { xs: '56px', sm: '64px' },
          bgcolor: '#f8fafc',
          minHeight: 'calc(100vh - 64px)',
        }}
      >
        <Container maxWidth="xl" sx={{ p: { xs: 2, sm: 3, md: 4 }, flexGrow: 1 }}>
          <Outlet />
        </Container>

        {/* Professional Global Footer for All Portals */}
        <Box
          component="footer"
          sx={{
            py: 3.5,
            px: { xs: 2, sm: 4 },
            color: '#e2e8f0',
            background: 'linear-gradient(110deg, #0b1730 0%, #142b4c 100%)',
            borderTop: `3px solid ${roleTheme.accentColor}`,
            mt: 'auto',
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1.4fr 1fr auto' },
              alignItems: 'center',
              gap: { xs: 2, md: 4 },
              maxWidth: 'xl',
              mx: 'auto',
            }}
          >
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                <FitnessCenterIcon sx={{ color: '#7dd3fc', fontSize: 20 }} />
                <Typography variant="body2" fontWeight={800} color="#fff">
                  FitCore Gym Management
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: '#b8c7dc', lineHeight: 1.7 }}>
                Memberships, training, classes, and fitness progress in one workspace.
              </Typography>
            </Box>

            <Box sx={{ textAlign: { xs: 'left', sm: 'center' } }}>
              <Typography variant="overline" fontWeight={800} letterSpacing={1} sx={{ color: '#b8c7dc' }}>
                Current workspace
              </Typography>
              <Typography variant="body2" fontWeight={700} color="#fff">
                {roleTheme.label}
              </Typography>
            </Box>

            <Typography variant="caption" sx={{ color: '#94a3b8', textAlign: { xs: 'left', sm: 'right' } }}>
              Copyright {CURRENT_YEAR} FitCore. All rights reserved.
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
