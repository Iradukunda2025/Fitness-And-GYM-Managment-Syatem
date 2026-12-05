import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Divider,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useAuth } from '../context/AuthContext';

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    bgcolor: '#fff',
  },
};

const twoColumnGrid = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
  gap: 2,
};

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    password: '',
    password_confirmation: '',
    gender: '',
    date_of_birth: '',
    address: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    emergency_contact_relation: '',
    fitness_goals: '',
    health_notes: '',
    bio: '',
    specialties: '',
    years_of_experience: '',
    qualifications: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (formData.password !== formData.password_confirmation) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const response = await register(formData);
      navigate('/login', {
        replace: true,
        state: { registrationMessage: response.message },
      });
    } catch (registrationError) {
      const response = registrationError.response?.data;

      if (response?.errors) {
        const firstError = Object.values(response.errors)[0];
        setError(firstError[0]);
      } else {
        setError(response?.message || 'Registration failed. Please check your information.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        py: { xs: 2.5, md: 4 },
        px: 2,
        backgroundImage: 'linear-gradient(rgba(15, 23, 42, 0.62), rgba(30, 58, 138, 0.76)), url(/images/register_background.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: { md: 'fixed' },
      }}
    >
      <Container maxWidth="md">
        <Card sx={{ overflow: 'hidden', borderRadius: 3, boxShadow: '0 24px 70px rgba(15, 23, 42, 0.2)' }}>
          <Box
            sx={{
              px: { xs: 2.5, sm: 3.5 },
              py: { xs: 2.5, sm: 3 },
              color: '#fff',
              backgroundImage: 'linear-gradient(115deg, rgba(30, 64, 175, 0.94), rgba(37, 99, 235, 0.8)), url(/images/register%20form.jpg)',
              backgroundPosition: 'center',
              backgroundSize: 'cover',
            }}
          >
            <Typography variant="h4" fontWeight={800} sx={{ mb: 0.75 }}>
              Create your FitCore account
            </Typography>
            <Typography variant="body2" sx={{ color: '#dbeafe', maxWidth: 620 }}>
              Choose a member or trainer account. Trainer accounts require administrator approval.
            </Typography>
          </Box>

          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            {error && <Alert severity="error" sx={{ mb: 2.5 }}>{error}</Alert>}

            <form onSubmit={handleSubmit}>
              <Box sx={{ mb: 2.5 }}>
                <Typography variant="h6" fontWeight={750} sx={{ mb: 1.75 }}>
                  Account details
                </Typography>
                <Box sx={twoColumnGrid}>
                  <TextField
                    label="Full name"
                    name="name"
                    required
                    fullWidth
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="name"
                    sx={fieldSx}
                  />
                  <TextField
                    label="Email address"
                    name="email"
                    type="email"
                    required
                    fullWidth
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    sx={fieldSx}
                  />
                  <TextField
                    label="Phone number"
                    name="phone"
                    required
                    fullWidth
                    value={formData.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    sx={fieldSx}
                  />
                  <TextField
                    label="Password"
                    name="password"
                    type="password"
                    required
                    fullWidth
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    helperText="Use at least 6 characters."
                    sx={fieldSx}
                  />
                  <TextField
                    label="Confirm password"
                    name="password_confirmation"
                    type="password"
                    required
                    fullWidth
                    value={formData.password_confirmation}
                    onChange={handleChange}
                    autoComplete="new-password"
                    sx={fieldSx}
                  />
                </Box>
                <TextField
                  select
                  label="Account type"
                  name="role"
                  required
                  fullWidth
                  value={formData.role}
                  onChange={handleChange}
                  helperText={formData.role === 'trainer' ? 'Trainer accounts require administrator approval.' : 'Select Member or Trainer.'}
                  sx={{ ...fieldSx, mt: 2 }}
                >
                  <MenuItem value="">Select account type</MenuItem>
                  <MenuItem value="member">Member</MenuItem>
                  <MenuItem value="trainer">Trainer</MenuItem>
                </TextField>
              </Box>

              {formData.role === 'member' && (
                <Accordion
                  disableGutters
                  elevation={0}
                  sx={{
                    mt: 2,
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px !important',
                    '&:before': { display: 'none' },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="member-profile-content"
                    id="member-profile-header"
                  >
                    <Typography fontWeight={700}>Optional member details</Typography>
                  </AccordionSummary>
                  <AccordionDetails id="member-profile-content" sx={{ pt: 0 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Add profile, emergency contact, and fitness information now or later.
                  </Typography>
                  <Box sx={twoColumnGrid}>
                    <TextField
                      select
                      label="Gender"
                      name="gender"
                      fullWidth
                      value={formData.gender}
                      onChange={handleChange}
                      sx={fieldSx}
                    >
                      <MenuItem value="">Not specified</MenuItem>
                      <MenuItem value="male">Male</MenuItem>
                      <MenuItem value="female">Female</MenuItem>
                      <MenuItem value="other">Other</MenuItem>
                    </TextField>
                    <TextField
                      label="Date of birth"
                      name="date_of_birth"
                      type="date"
                      fullWidth
                      value={formData.date_of_birth}
                      onChange={handleChange}
                      slotProps={{ inputLabel: { shrink: true } }}
                      sx={fieldSx}
                    />
                    <TextField
                      label="Address"
                      name="address"
                      fullWidth
                      value={formData.address}
                      onChange={handleChange}
                      sx={{ ...fieldSx, gridColumn: { sm: '1 / -1' } }}
                    />
                  </Box>

                  <Divider sx={{ my: 2.5 }} />
                  <Typography variant="h6" fontWeight={750} sx={{ mb: 1.75 }}>
                    Emergency contact <Typography component="span" variant="body2" color="text.secondary">(optional)</Typography>
                  </Typography>
                  <Box sx={{ ...twoColumnGrid, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' } }}>
                    <TextField
                      label="Contact name"
                      name="emergency_contact_name"
                      fullWidth
                      value={formData.emergency_contact_name}
                      onChange={handleChange}
                      sx={fieldSx}
                    />
                    <TextField
                      label="Contact phone"
                      name="emergency_contact_phone"
                      fullWidth
                      value={formData.emergency_contact_phone}
                      onChange={handleChange}
                      sx={fieldSx}
                    />
                    <TextField
                      label="Relationship"
                      name="emergency_contact_relation"
                      fullWidth
                      value={formData.emergency_contact_relation}
                      onChange={handleChange}
                      sx={fieldSx}
                    />
                  </Box>

                  <Divider sx={{ my: 2.5 }} />
                  <Typography variant="h6" fontWeight={750} sx={{ mb: 1.75 }}>
                    Fitness and health <Typography component="span" variant="body2" color="text.secondary">(optional)</Typography>
                  </Typography>
                  <Box sx={twoColumnGrid}>
                    <TextField
                      label="Fitness goals"
                      name="fitness_goals"
                      multiline
                      minRows={2}
                      fullWidth
                      value={formData.fitness_goals}
                      onChange={handleChange}
                      sx={fieldSx}
                    />
                    <TextField
                      label="Health notes"
                      name="health_notes"
                      multiline
                      minRows={2}
                      fullWidth
                      value={formData.health_notes}
                      onChange={handleChange}
                      sx={fieldSx}
                    />
                  </Box>
                  </AccordionDetails>
                </Accordion>
              )}

              {formData.role === 'trainer' && (
                <Accordion
                  disableGutters
                  elevation={0}
                  sx={{
                    mt: 2,
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px !important',
                    '&:before': { display: 'none' },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="trainer-profile-content"
                    id="trainer-profile-header"
                  >
                    <Typography fontWeight={700}>Optional trainer details</Typography>
                  </AccordionSummary>
                  <AccordionDetails id="trainer-profile-content" sx={{ pt: 0 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Add your experience and qualifications to support your application.
                  </Typography>
                  <Box sx={twoColumnGrid}>
                    <TextField
                      label="Specialties"
                      name="specialties"
                      fullWidth
                      value={formData.specialties}
                      onChange={handleChange}
                      sx={fieldSx}
                    />
                    <TextField
                      label="Years of experience"
                      name="years_of_experience"
                      type="number"
                      fullWidth
                      value={formData.years_of_experience}
                      onChange={handleChange}
                      slotProps={{ htmlInput: { min: 0 } }}
                      sx={fieldSx}
                    />
                    <TextField
                      label="Qualifications"
                      name="qualifications"
                      fullWidth
                      value={formData.qualifications}
                      onChange={handleChange}
                      sx={{ ...fieldSx, gridColumn: { sm: '1 / -1' } }}
                    />
                    <TextField
                      label="Professional bio"
                      name="bio"
                      multiline
                      minRows={2}
                      fullWidth
                      value={formData.bio}
                      onChange={handleChange}
                      sx={{ ...fieldSx, gridColumn: { sm: '1 / -1' } }}
                    />
                  </Box>
                  </AccordionDetails>
                </Accordion>
              )}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading || !formData.role}
                startIcon={<HowToRegIcon />}
                sx={{ mt: 3, py: 1.3, fontWeight: 700 }}
              >
                {loading
                  ? <CircularProgress size={24} color="inherit" />
                  : !formData.role
                    ? 'Choose account type to continue'
                  : formData.role === 'trainer'
                    ? 'Submit trainer application'
                    : 'Create member account'}
              </Button>

              <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mt: 2.5 }}>
                Already have an account?{' '}
                <RouterLink to="/login" style={{ color: '#2563eb', fontWeight: 700, textDecoration: 'none' }}>
                  Sign in
                </RouterLink>
              </Typography>
            </form>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
