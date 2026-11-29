import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import loginHero from '../assets/g3.jpg';
import gymBackground from '../assets/g1.jpg';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  Divider,
  Chip,
  CircularProgress,
  Container,
  Paper
} from '@mui/material';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (user.role === 'trainer') {
        navigate('/trainer/dashboard');
      } else {
        navigate('/member/dashboard');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.errors?.email?.[0] ||
        'Invalid email or password. Please verify credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  const setDemoCredentials = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        py: 4,
        px: 2,
        backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.82), rgba(30, 58, 138, 0.88)), url(${gymBackground})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <Container maxWidth="md">
        <Card
          sx={{
            borderRadius: 4,
            overflow: 'hidden',
            boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            bgcolor: '#ffffff',
          }}
        >
          {/* Left Visual Branding Career Panel */}
          <Box
            sx={{
              flex: 1.1,
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              p: 4,
              color: '#fff',
              backgroundImage: `linear-gradient(135deg, rgba(30, 58, 138, 0.92) 0%, rgba(37, 99, 235, 0.85) 100%), url(${loginHero})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: 2,
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(8px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <FitnessCenterIcon fontSize="medium" />
                </Box>
                <Typography variant="h5" fontWeight={800} letterSpacing={0.5}>
                  ApexFit Gym
                </Typography>
              </Box>

              <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1.2, mb: 2 }}>
                Elevate Your Fitness Operations
              </Typography>
              <Typography variant="body2" sx={{ color: '#bfdbfe', mb: 3 }}>
                Integrated Gym Membership and Fitness Management System for members, trainers, and administrators.
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CheckCircleOutlineIcon sx={{ color: '#34d399', fontSize: 20 }} />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>Interactive Workout Tracking</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CheckCircleOutlineIcon sx={{ color: '#34d399', fontSize: 20 }} />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>Live Group Class Reservations</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CheckCircleOutlineIcon sx={{ color: '#34d399', fontSize: 20 }} />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>Automated Invoicing & Receipts</Typography>
                </Box>
              </Box>
            </Box>

            <Box sx={{ mt: 4, pt: 2, borderTop: '1px solid rgba(255,255,255,0.2)' }}>
              <Typography variant="caption" sx={{ color: '#93c5fd', display: 'block' }}>
                TVET LEVEL 7 ITLAW701 • Advanced Web Platform
              </Typography>
            </Box>
          </Box>

          {/* Right Login Form Panel */}
          <Box sx={{ flex: 1.3, p: { xs: 3, sm: 4 }, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h5" fontWeight={800} color="#0f172a">
                Welcome Back
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Please enter your credentials to log in to your account
              </Typography>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <TextField
                label="Email Address"
                type="email"
                fullWidth
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                margin="normal"
                placeholder="e.g. member.alice@apexfit.com"
                InputProps={{ sx: { borderRadius: 2 } }}
              />

              <TextField
                label="Password"
                type="password"
                fullWidth
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                margin="normal"
                placeholder="Enter password"
                InputProps={{ sx: { borderRadius: 2 } }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{
                  mt: 3,
                  mb: 2,
                  py: 1.4,
                  fontSize: '1rem',
                  fontWeight: 700,
                  borderRadius: 2,
                  boxShadow: '0 4px 14px rgba(37,99,235,0.35)',
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
              </Button>
            </form>

            <Box sx={{ textAlign: 'center', my: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Don't have an account?{' '}
                <RouterLink to="/register" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>
                  Register as a New Member
                </RouterLink>
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }}>
              <Chip label="Quick Demo Login Accounts" size="small" sx={{ fontSize: '0.75rem', fontWeight: 600 }} />
            </Divider>

            {/* Quick Demo Fill Buttons for Examiners */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Button
                variant="outlined"
                color="error"
                size="small"
                onClick={() => setDemoCredentials('admin@apexfit.com')}
                sx={{ justifyContent: 'flex-start', py: 0.8, textTransform: 'none' }}
              >
                <strong>Admin:</strong>&nbsp;admin@apexfit.com (Password: password123)
              </Button>
              <Button
                variant="outlined"
                color="secondary"
                size="small"
                onClick={() => setDemoCredentials('trainer.john@apexfit.com')}
                sx={{ justifyContent: 'flex-start', py: 0.8, textTransform: 'none' }}
              >
                <strong>Trainer:</strong>&nbsp;trainer.john@apexfit.com (Password: password123)
              </Button>
              <Button
                variant="outlined"
                color="primary"
                size="small"
                onClick={() => setDemoCredentials('member.alice@apexfit.com')}
                sx={{ justifyContent: 'flex-start', py: 0.8, textTransform: 'none' }}
              >
                <strong>Member:</strong>&nbsp;member.alice@apexfit.com (Password: password123)
              </Button>
            </Box>
          </Box>
        </Card>
      </Container>
    </Box>
  );
}
