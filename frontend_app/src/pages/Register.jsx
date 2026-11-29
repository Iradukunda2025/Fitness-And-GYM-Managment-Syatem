import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import registerHero from '../assets/g2.jpg';
import gymBackground from '../assets/g4.jpg';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  MenuItem,
  CircularProgress,
  Container,
  Divider,
} from '@mui/material';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
    gender: 'male',
    date_of_birth: '',
    address: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    emergency_contact_relation: '',
    fitness_goals: '',
    health_notes: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.password_confirmation) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register(formData);
      navigate('/member/dashboard');
    } catch (err) {
      const errRes = err.response?.data;
      if (errRes?.errors) {
        const firstErrorKey = Object.keys(errRes.errors)[0];
        setError(errRes.errors[firstErrorKey][0]);
      } else {
        setError(errRes?.message || 'Registration failed. Please check inputs.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        py: 6,
        px: 2,
        backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.85), rgba(30, 58, 138, 0.90)), url(${gymBackground})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <Container maxWidth="lg">
        <Card sx={{ borderRadius: 4, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}>
          {/* Header Banner with Career Gym Visual Overlay */}
          <Box
            sx={{
              position: 'relative',
              p: { xs: 3, md: 5 },
              color: '#fff',
              backgroundImage: `linear-gradient(135deg, rgba(30, 58, 138, 0.92) 0%, rgba(37, 99, 235, 0.85) 100%), url(${registerHero})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 3,
            }}
          >
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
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
                  ApexFit Gym Registration
                </Typography>
              </Box>
              <Typography variant="h4" fontWeight={800} sx={{ mt: 1, mb: 1 }}>
                Start Your Fitness Transformation
              </Typography>
              <Typography variant="body2" sx={{ color: '#bfdbfe', maxWidth: 620 }}>
                Fill out the standard member profile below. Your information is securely maintained according to Level 7 ITLAW701 regulatory standards.
              </Typography>
            </Box>

            <Box
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.15)',
                backdropFilter: 'blur(10px)',
                p: 2.5,
                borderRadius: 3,
                border: '1px solid rgba(255, 255, 255, 0.25)',
                minWidth: { md: 260 },
              }}
            >
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1, color: '#f8fafc' }}>
                Included Benefits:
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <CheckCircleOutlineIcon sx={{ color: '#34d399', fontSize: 18 }} />
                <Typography variant="caption">Assigned Personal Trainer</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <CheckCircleOutlineIcon sx={{ color: '#34d399', fontSize: 18 }} />
                <Typography variant="caption">Flexible Class Bookings</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CheckCircleOutlineIcon sx={{ color: '#34d399', fontSize: 18 }} />
                <Typography variant="caption">Progress Charts & BMI Tracking</Typography>
              </Box>
            </Box>
          </Box>

          <CardContent sx={{ p: { xs: 3, sm: 5 }, bgcolor: '#ffffff' }}>
            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <Typography variant="h6" fontWeight={800} color="primary.main" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box component="span" sx={{ width: 8, height: 20, bgcolor: 'primary.main', borderRadius: 1 }} />
                1. Account & Personal Information
              </Typography>
              <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Full Name"
                    name="name"
                    required
                    fullWidth
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Alice Uwase"
                    InputProps={{ sx: { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Email Address"
                    name="email"
                    type="email"
                    required
                    fullWidth
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="alice@apexfit.com"
                    InputProps={{ sx: { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Phone Number"
                    name="phone"
                    required
                    fullWidth
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+250 788 123 456"
                    InputProps={{ sx: { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12} sm={3}>
                  <TextField
                    select
                    label="Gender"
                    name="gender"
                    fullWidth
                    value={formData.gender}
                    onChange={handleChange}
                    InputProps={{ sx: { borderRadius: 2 } }}
                  >
                    <MenuItem value="male">Male</MenuItem>
                    <MenuItem value="female">Female</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <TextField
                    label="Date of Birth"
                    name="date_of_birth"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    value={formData.date_of_birth}
                    onChange={handleChange}
                    InputProps={{ sx: { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Residential Address / City"
                    name="address"
                    fullWidth
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="e.g. Karongi, Western Province"
                    InputProps={{ sx: { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Account Password"
                    name="password"
                    type="password"
                    required
                    fullWidth
                    value={formData.password}
                    onChange={handleChange}
                    helperText="Minimum 8 characters with letters & numbers"
                    InputProps={{ sx: { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Confirm Password"
                    name="password_confirmation"
                    type="password"
                    required
                    fullWidth
                    value={formData.password_confirmation}
                    onChange={handleChange}
                    InputProps={{ sx: { borderRadius: 2 } }}
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 4 }} />

              <Typography variant="h6" fontWeight={800} color="primary.main" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box component="span" sx={{ width: 8, height: 20, bgcolor: 'primary.main', borderRadius: 1 }} />
                2. Emergency Contact Information
              </Typography>
              <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Contact Person Name"
                    name="emergency_contact_name"
                    fullWidth
                    value={formData.emergency_contact_name}
                    onChange={handleChange}
                    placeholder="Family member or guardian"
                    InputProps={{ sx: { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Emergency Phone"
                    name="emergency_contact_phone"
                    fullWidth
                    value={formData.emergency_contact_phone}
                    onChange={handleChange}
                    placeholder="+250 788 000 111"
                    InputProps={{ sx: { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Relationship"
                    name="emergency_contact_relation"
                    fullWidth
                    value={formData.emergency_contact_relation}
                    onChange={handleChange}
                    placeholder="e.g. Spouse, Brother, Parent"
                    InputProps={{ sx: { borderRadius: 2 } }}
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 4 }} />

              <Typography variant="h6" fontWeight={800} color="primary.main" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box component="span" sx={{ width: 8, height: 20, bgcolor: 'primary.main', borderRadius: 1 }} />
                3. Fitness Goals & Relevant Health Notes
              </Typography>
              <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Primary Fitness Goals"
                    name="fitness_goals"
                    multiline
                    rows={3}
                    fullWidth
                    value={formData.fitness_goals}
                    onChange={handleChange}
                    placeholder="e.g. Muscle gain, cardiovascular endurance, weight loss..."
                    InputProps={{ sx: { borderRadius: 2 } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Relevant Health / Medical Notes"
                    name="health_notes"
                    multiline
                    rows={3}
                    fullWidth
                    value={formData.health_notes}
                    onChange={handleChange}
                    placeholder="e.g. Previous injuries, asthma, heart considerations..."
                    InputProps={{ sx: { borderRadius: 2 } }}
                  />
                </Grid>
              </Grid>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{
                  mt: 4,
                  py: 1.6,
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  borderRadius: 2,
                  boxShadow: '0 4px 14px rgba(37,99,235,0.35)',
                }}
                startIcon={<HowToRegIcon />}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Register & Create Membership Profile'}
              </Button>

              <Box sx={{ textAlign: 'center', mt: 3 }}>
                <Typography variant="body2" color="text.secondary">
                  Already registered?{' '}
                  <RouterLink to="/login" style={{ color: '#2563eb', fontWeight: 700, textDecoration: 'none' }}>
                    Sign in to your account
                  </RouterLink>
                </Typography>
              </Box>
            </form>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
