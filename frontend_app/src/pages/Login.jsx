import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom';
import loginHero from '../assets/g3.jpg';
const gymBackground = '/images/login%20background.jpg';
import {
  Box,
  Card,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Container,
  IconButton,
} from '@mui/material';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [challengeId, setChallengeId] = useState('');
  const [challengeQuestion, setChallengeQuestion] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [challengeLoading, setChallengeLoading] = useState(true);
  const [challengeError, setChallengeError] = useState('');

  const refreshChallenge = useCallback(async () => {
    setChallengeLoading(true);
    setChallengeError('');

    try {
      const response = await api.get('/login-challenge');
      setChallengeId(response.data.challenge_id);
      setChallengeQuestion(response.data.question);
      setChallengeAnswer('');
    } catch (challengeLoadError) {
      console.error('Failed to load login verification challenge:', challengeLoadError);
      setChallengeId('');
      setChallengeQuestion('');
      setChallengeError('Unable to load human verification. Please try again.');
    } finally {
      setChallengeLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    api.get('/login-challenge')
      .then((response) => {
        if (active) {
          setChallengeId(response.data.challenge_id);
          setChallengeQuestion(response.data.question);
          setChallengeAnswer('');
        }
      })
      .catch((challengeLoadError) => {
        if (active) {
          console.error('Failed to load login verification challenge:', challengeLoadError);
          setChallengeError('Unable to load human verification. Please try again.');
        }
      })
      .finally(() => {
        if (active) {
          setChallengeLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password, {
        captcha_challenge_id: challengeId,
        captcha_answer: challengeAnswer.trim(),
      });
      if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else if (user.role === 'trainer') {
        navigate('/trainer/dashboard', { replace: true });
      } else {
        navigate('/member/dashboard', { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.errors?.captcha_answer?.[0] ||
        err.response?.data?.errors?.email?.[0] ||
        err.response?.data?.message ||
        'Invalid email or password. Please verify credentials.'
      );
      await refreshChallenge();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 'calc(100vh - 136px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        py: { xs: 3, md: 4 },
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
                  FitCore Gym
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

            {location.state?.registrationMessage && (
              <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
                {location.state.registrationMessage}
              </Alert>
            )}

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

              <Box
                role="group"
                aria-labelledby="human-verification-title"
                sx={{
                  mt: 2,
                  p: 2,
                  border: '1px solid #cbd5e1',
                  borderRadius: 2,
                  bgcolor: '#f8fafc',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                  <Box>
                    <Typography id="human-verification-title" variant="subtitle2" fontWeight={700}>
                      Human verification
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {challengeLoading ? 'Loading question...' : challengeQuestion || 'A verification question will appear here.'}
                    </Typography>
                  </Box>
                  <IconButton
                    type="button"
                    aria-label="Get a new verification question"
                    onClick={refreshChallenge}
                    disabled={challengeLoading || loading}
                  >
                    {challengeLoading ? <CircularProgress size={20} /> : <RefreshIcon />}
                  </IconButton>
                </Box>
                <TextField
                  label="Answer"
                  name="captcha_answer"
                  type="text"
                  required
                  fullWidth
                  value={challengeAnswer}
                  onChange={(event) => setChallengeAnswer(event.target.value)}
                  disabled={challengeLoading || !challengeId}
                  autoComplete="off"
                  slotProps={{ htmlInput: { inputMode: 'numeric', pattern: '[0-9]*' } }}
                  sx={{ mt: 1.5, '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: '#fff' } }}
                />
              </Box>
              {challengeError && (
                <Alert severity="error" sx={{ mt: 1.5, borderRadius: 2 }}>
                  {challengeError}
                </Alert>
              )}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading || challengeLoading || !challengeId || !challengeAnswer.trim()}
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
                  Create an account
                </RouterLink>
              </Typography>
            </Box>
          </Box>
        </Card>
      </Container>
    </Box>
  );
}
