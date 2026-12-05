import React from 'react';
import { Link as RouterLink, Outlet, useNavigate } from 'react-router-dom';
import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useAuth } from '../context/AuthContext';

const CURRENT_YEAR = new Date().getFullYear();

const publicLinks = [
  { label: 'Home', href: '/' },
  { label: 'Memberships', href: '/#plans-section' },
  { label: 'Classes', href: '/#classes-section' },
  { label: 'Coaches', href: '/#trainers-section' },
];

export default function PublicLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const dashboardPath = user
    ? user.role === 'admin'
      ? '/admin/dashboard'
      : user.role === 'trainer'
        ? '/trainer/dashboard'
        : '/member/dashboard'
    : null;

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#f8fafc' }}>
      <AppBar
        component="header"
        position="sticky"
        elevation={0}
        sx={{
          color: '#fff',
          background: 'linear-gradient(110deg, #0b1730 0%, #142b4c 100%)',
          borderBottom: '1px solid rgba(148, 163, 184, 0.2)',
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: { xs: 68, sm: 76 }, justifyContent: 'space-between', gap: 2 }}>
            <Box
              component={RouterLink}
              to="/"
              sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'inherit', textDecoration: 'none', flexShrink: 0 }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 2.5,
                  color: '#fff',
                  background: 'linear-gradient(135deg, #38bdf8 0%, #2563eb 100%)',
                  boxShadow: '0 6px 20px rgba(37, 99, 235, 0.35)',
                }}
              >
                <FitnessCenterIcon />
              </Box>
              <Box>
                <Typography variant="subtitle1" fontWeight={800} lineHeight={1.15} letterSpacing={0.2}>
                  FitCore
                </Typography>
                <Typography variant="caption" sx={{ color: '#b8c7dc', letterSpacing: 0.5 }}>
                  FITNESS &amp; WELLNESS
                </Typography>
              </Box>
            </Box>

            <Box
              component="nav"
              aria-label="Main navigation"
              sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5 }}
            >
              {publicLinks.map((link) => (
                <Button
                  key={link.label}
                  component="a"
                  href={link.href}
                  sx={{
                    color: '#dbeafe',
                    px: 1.5,
                    '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.1)' },
                  }}
                >
                  {link.label}
                </Button>
              ))}
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1.25 }, flexShrink: 0 }}>
              {dashboardPath ? (
                <Button
                  variant="contained"
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => navigate(dashboardPath)}
                  sx={{ bgcolor: '#2563eb', '&:hover': { bgcolor: '#1d4ed8' } }}
                >
                  My Dashboard
                </Button>
              ) : (
                <>
                  <Button
                    component={RouterLink}
                    to="/login"
                    sx={{ color: '#e2e8f0', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
                  >
                    Sign in
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/register"
                    variant="contained"
                    sx={{ bgcolor: '#2563eb', '&:hover': { bgcolor: '#1d4ed8' } }}
                  >
                    Join FitCore
                  </Button>
                </>
              )}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="main" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Outlet />
      </Box>

      <Box
        component="footer"
        sx={{
          color: '#e2e8f0',
          pt: { xs: 5, md: 6 },
          pb: 2.5,
          px: 2,
          background: 'linear-gradient(110deg, #0b1730 0%, #142b4c 100%)',
          borderTop: '3px solid #2563eb',
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1.4fr 1fr 1.2fr' },
              gap: { xs: 3.5, md: 6 },
              pb: 4,
            }}
          >
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.5 }}>
                <Box sx={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: 2, bgcolor: '#2563eb', color: '#fff' }}>
                  <FitnessCenterIcon fontSize="small" />
                </Box>
                <Typography variant="h6" fontWeight={800} color="#fff">
                  FitCore
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ color: '#b8c7dc', maxWidth: 360, lineHeight: 1.8 }}>
                A connected fitness platform for managing memberships, training, classes, and personal progress.
              </Typography>
            </Box>

            <Box component="nav" aria-label="Explore FitCore">
              <Typography variant="overline" fontWeight={800} letterSpacing={1.2} color="#fff">
                Explore
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.5, mt: 1 }}>
                {publicLinks.map((link) => (
                  <Button
                    key={link.label}
                    component="a"
                    href={link.href}
                    sx={{ justifyContent: 'flex-start', color: '#b8c7dc', px: 0, '&:hover': { color: '#fff' } }}
                  >
                    {link.label}
                  </Button>
                ))}
              </Box>
            </Box>

            <Box>
              <Typography variant="overline" fontWeight={800} letterSpacing={1.2} color="#fff">
                Built for your routine
              </Typography>
              <Typography variant="body2" sx={{ color: '#b8c7dc', mt: 1, lineHeight: 1.8 }}>
                Members can explore plans, reserve classes, and follow fitness progress. Trainers can support members with coaching and workout plans.
              </Typography>
              <Button
                component={RouterLink}
                to="/register"
                endIcon={<ArrowForwardIcon />}
                sx={{ mt: 1.25, p: 0, color: '#7dd3fc', '&:hover': { bgcolor: 'transparent', color: '#fff' } }}
              >
                Choose your account type
              </Button>
            </Box>
          </Box>

          <Box
            sx={{
              pt: 2,
              borderTop: '1px solid rgba(148, 163, 184, 0.24)',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
            }}
          >
            <Typography variant="caption" sx={{ color: '#94a3b8' }}>
              Copyright {CURRENT_YEAR} FitCore. All rights reserved.
            </Typography>
            <Typography variant="caption" sx={{ color: '#94a3b8', textAlign: 'center' }}>
              Memberships, training, and fitness progress in one place.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
