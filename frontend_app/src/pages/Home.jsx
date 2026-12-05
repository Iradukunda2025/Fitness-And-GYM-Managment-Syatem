
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Paper,
  Avatar,
  IconButton
} from '@mui/material';

import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';

const heroImg = '/images/landing%20page%202.jpg';
import classImg1 from '../assets/g2.jpg';
import trainerImg1 from '../assets/g3.jpg';
import gymEquipImg from '../assets/g4.jpg';
import memberWorkoutImg from '../assets/g5.jpg';
import api from '../api/axios';

const heroSlides = [
  {
    label: 'FITNESS THAT FITS YOUR LIFE',
    title: 'Elevate Your Fitness & Health with Modern Technology',
    description:
      'Manage gym memberships, book live classes with certified trainers, track personal workout metrics, and achieve your peak physical condition seamlessly.',
    image: heroImg,
  },
  {
    label: 'GROUP FITNESS & WELLNESS',
    title: 'Find a class that keeps you moving',
    description:
      'Discover energizing group sessions, reserve your spot, and train alongside a community that helps you stay motivated.',
    image: classImg1,
  },
  {
    label: 'EXPERT COACHING',
    title: 'Get guidance for every goal',
    description:
      'Connect with experienced coaches, follow a personal workout plan, and make every training session count.',
    image: trainerImg1,
  },
  {
    label: 'YOUR TRAINING SPACE',
    title: 'Make every workout count',
    description:
      'Explore the equipment, classes, and membership options that help you build a stronger, healthier routine.',
    image: gymEquipImg,
  },
  {
    label: 'STRENGTH & PROGRESS',
    title: 'Celebrate every step forward',
    description:
      'Track your progress, build consistency, and keep moving toward the milestones that matter to you.',
    image: memberWorkoutImg,
  },
];

// Local icons: no @mui/icons-material dependency required.
const LocalIcon = ({ children, color, fontSize = 22, sx = {} }) => {
  const colors = {
    primary: '#2563eb',
    success: '#10b981',
    warning: '#f59e0b',
    secondary: '#8b5cf6',
    action: '#64748b'
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: sx.fontSize || fontSize,
        color: sx.color || colors[color] || color || 'currentColor',
        lineHeight: 1
      }}
    >
      {children}
    </span>
  );
};

const CheckCircleIcon = (props) => (
  <LocalIcon {...props}>✓</LocalIcon>
);

const AccessTimeIcon = (props) => (
  <LocalIcon {...props}>🕒</LocalIcon>
);

// Safely convert API responses into arrays.
const getArray = (response) => {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.data?.data)) {
    return response.data.data;
  }

  if (Array.isArray(response?.data?.items)) {
    return response.data.items;
  }

  return [];
};

export default function Home() {
  const navigate = useNavigate();
  const heroPointerInteraction = useRef(false);

  const [plans, setPlans] = useState([]);
  const [classes, setClasses] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [isHeroManuallyPaused, setIsHeroManuallyPaused] = useState(false);
  const [isHeroHovered, setIsHeroHovered] = useState(false);
  const [isHeroFocused, setIsHeroFocused] = useState(false);
  const [isHeroTouching, setIsHeroTouching] = useState(false);
  const isHeroPaused =
    isHeroManuallyPaused || isHeroHovered || isHeroFocused || isHeroTouching;

  useEffect(() => {
    if (isHeroPaused) return undefined;

    const timer = window.setTimeout(() => {
      setActiveHeroSlide((current) => (current + 1) % heroSlides.length);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [activeHeroSlide, isHeroPaused]);

  useEffect(() => {
    let isMounted = true;

    const fetchPublicData = async () => {
      try {
        const [plansRes, classesRes, trainersRes] = await Promise.all([
          api.get('/membership-plans'),
          api.get('/classes'),
          api.get('/trainers')
        ]);

        if (!isMounted) return;

        setPlans(getArray(plansRes.data));
        setClasses(getArray(classesRes.data));
        setTrainers(getArray(trainersRes.data));
      } catch (error) {
        console.error('Failed to load public data:', error);
      }
    };

    fetchPublicData();

    return () => {
      isMounted = false;
    };
  }, []);

  const currentHeroSlide = heroSlides[activeHeroSlide];

  const changeHeroSlide = (offset) => {
    setActiveHeroSlide(
      (current) => (current + offset + heroSlides.length) % heroSlides.length
    );
  };

  return (
    <Box sx={{ bgcolor: '#ffffff', flex: 1 }}>

      {/* Hero Section */}
      <Box
        onMouseEnter={() => setIsHeroHovered(true)}
        onMouseLeave={() => setIsHeroHovered(false)}
        onPointerDownCapture={() => {
          heroPointerInteraction.current = true;
          setIsHeroFocused(false);
        }}
        onPointerUpCapture={() => {
          heroPointerInteraction.current = false;
        }}
        onPointerCancelCapture={() => {
          heroPointerInteraction.current = false;
        }}
        onFocusCapture={() => {
          if (!heroPointerInteraction.current) {
            setIsHeroFocused(true);
          }
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsHeroFocused(false);
          }
        }}
        onTouchStart={() => setIsHeroTouching(true)}
        onTouchEnd={() => setIsHeroTouching(false)}
        onTouchCancel={() => setIsHeroTouching(false)}
        sx={{
          bgcolor: '#0f172a',
          color: '#ffffff',
          pt: { xs: 8, md: 12 },
          pb: { xs: 10, md: 14 },
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
        }}
      >
        {heroSlides.map((slide, index) => (
          <Box
            key={slide.label}
            component="img"
            src={slide.image}
            alt=""
            aria-hidden="true"
            sx={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center',
              opacity: index === activeHeroSlide ? 0.38 : 0,
              transition: 'opacity 900ms ease-in-out',
              zIndex: 0,
              '@media (prefers-reduced-motion: reduce)': {
                transition: 'none',
              },
            }}
          />
        ))}

        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, rgba(15, 23, 42, 0.88) 0%, rgba(15, 23, 42, 0.52) 58%, rgba(30, 27, 75, 0.48) 100%)',
            zIndex: 1,
          }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
          <Grid container spacing={4} alignItems="center">

            <Grid item xs={12} md={7}>
              <Typography
                variant="overline"
                fontWeight={700}
                letterSpacing={1.4}
                sx={{ color: '#7dd3fc' }}
              >
                {currentHeroSlide.label}
              </Typography>
              <Typography
                variant="h2"
                fontWeight={800}
                sx={{
                  mb: 2,
                  lineHeight: 1.15,
                  fontSize: { xs: '2.25rem', md: '3rem' },
                  maxWidth: 720,
                }}
              >
                {currentHeroSlide.title}
              </Typography>

              <Typography
                variant="h6"
                sx={{
                  color: '#94a3b8',
                  mb: 4,
                  fontWeight: 400,
                  maxWidth: 540
                }}
              >
                {currentHeroSlide.description}
              </Typography>

              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => navigate('/register')}
                  sx={{ py: 1.5, px: 3, fontSize: '1rem' }}
                >
                  Start Your Journey
                </Button>

                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => {
                    const element = document.getElementById('plans-section');
                    element?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  sx={{
                    color: '#ffffff',
                    borderColor: '#475569',
                    py: 1.5,
                    px: 3
                  }}
                >
                  View Membership Plans
                </Button>
              </Box>
            </Grid>

            <Grid item xs={12} md={5}>
              <Paper
                elevation={6}
                sx={{
                  p: 3,
                  bgcolor: 'rgba(255, 255, 255, 0.05)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 4,
                  color: '#ffffff'
                }}
              >
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  🔥 Why Train at FitCore?
                </Typography>

                <List dense>
                  {[
                    'Personalized structured workout plans from expert coaches',
                    'Automated attendance checking & class seat reservation',
                    'Dynamic fitness charts for BMI, body weight, and strength',
                    'Direct private messaging with your assigned trainer'
                  ].map((item, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CheckCircleIcon sx={{ color: '#10b981' }} />
                      </ListItemIcon>
                      <ListItemText primary={item} />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Grid>

          </Grid>

          <Box
            role="region"
            aria-label="Featured fitness highlights"
            aria-roledescription="carousel"
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: { xs: 'center', md: 'flex-start' },
              gap: 1,
              mt: 3,
              color: '#fff',
            }}
          >
            <IconButton
              aria-label="Previous featured highlight"
              onClick={() => changeHeroSlide(-1)}
              sx={{ color: 'inherit' }}
            >
              <ArrowBackIosNewIcon fontSize="small" />
            </IconButton>

            {heroSlides.map((slide, index) => (
              <IconButton
                key={slide.label}
                aria-label={`Show ${slide.label.toLowerCase()} highlight`}
                aria-current={index === activeHeroSlide ? 'true' : undefined}
                onClick={() => setActiveHeroSlide(index)}
                sx={{ p: 1, color: 'inherit' }}
              >
                <Box
                  component="span"
                  sx={{
                    display: 'block',
                    width: index === activeHeroSlide ? 22 : 8,
                    height: 8,
                    borderRadius: 4,
                    bgcolor:
                      index === activeHeroSlide
                        ? '#7dd3fc'
                        : 'rgba(255,255,255,0.65)',
                    transition: 'width 200ms ease',
                  }}
                />
              </IconButton>
            ))}

            <IconButton
              aria-label="Next featured highlight"
              onClick={() => changeHeroSlide(1)}
              sx={{ color: 'inherit' }}
            >
              <ArrowForwardIosIcon fontSize="small" />
            </IconButton>

            <IconButton
              aria-label={
                isHeroManuallyPaused
                  ? 'Resume automatic highlights'
                  : 'Pause automatic highlights'
              }
              onClick={() => setIsHeroManuallyPaused((paused) => !paused)}
              sx={{ ml: 1, color: 'inherit' }}
            >
              {isHeroManuallyPaused ? <PlayArrowIcon /> : <PauseIcon />}
            </IconButton>
          </Box>
        </Container>
      </Box>

      {/* Membership Packages Section */}
      <Box id="plans-section" sx={{ py: 10, bgcolor: '#f8fafc' }}>
        <Container maxWidth="lg">

          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography
              variant="overline"
              color="primary"
              fontWeight={700}
              letterSpacing={1}
            >
              FLEXIBLE SUBSCRIPTIONS
            </Typography>

            <Typography variant="h3" fontWeight={800} color="#0f172a">
              Choose the Perfect Membership Package
            </Typography>

            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mt: 1, maxWidth: 600, mx: 'auto' }}
            >
              Transparent pricing with no hidden fees. All packages include
              access to equipment, locker rooms, and mobile self check-in.
            </Typography>
          </Box>

          <Grid container spacing={4} justifyContent="center">
            {plans.map((p, index) => {
              const benefits = Array.isArray(p.benefits)
                ? p.benefits
                : [];

              const planName = p.name || 'Membership Plan';

              const isFeatured =
                planName.toLowerCase().includes('gold') ||
                planName.toLowerCase().includes('vip');

              return (
                <Grid item xs={12} sm={6} md={4} key={p.id ?? index}>
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      borderRadius: 4,
                      position: 'relative',
                      border: isFeatured
                        ? '2px solid #2563eb'
                        : '1px solid #e2e8f0'
                    }}
                  >
                    <CardContent sx={{ p: 4, flexGrow: 1 }}>
                      <Typography variant="h5" fontWeight={700} gutterBottom>
                        {planName}
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ minHeight: 40, mb: 2 }}
                      >
                        {p.description || 'Enjoy our gym membership benefits.'}
                      </Typography>

                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'baseline',
                          mb: 3
                        }}
                      >
                        <Typography variant="h3" fontWeight={800} color="primary">
                          ${p.price ?? 0}
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ ml: 1 }}
                        >
                          / {p.duration_days ?? 0} Days
                        </Typography>
                      </Box>

                      <Divider sx={{ mb: 2 }} />

                      <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                        Package Benefits:
                      </Typography>

                      <List dense sx={{ mb: 3 }}>
                        {benefits.map((benefit, i) => (
                          <ListItem key={i} disableGutters>
                            <ListItemIcon sx={{ minWidth: 28 }}>
                              <CheckCircleIcon
                                sx={{ color: '#10b981', fontSize: 18 }}
                              />
                            </ListItemIcon>

                            <ListItemText
                              primary={
                                <Typography sx={{ fontSize: '0.85rem' }}>
                                  {benefit}
                                </Typography>
                              }
                            />
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>

                    <Box sx={{ p: 3, pt: 0 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        size="large"
                        onClick={() => navigate('/login')}
                      >
                        Subscribe Now
                      </Button>
                    </Box>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {plans.length === 0 && (
            <Typography
              textAlign="center"
              color="text.secondary"
              sx={{ mt: 3 }}
            >
              Membership packages are currently unavailable.
            </Typography>
          )}

        </Container>
      </Box>

      {/* Featured Classes Section */}
      <Box id="classes-section" sx={{ py: 10, bgcolor: '#ffffff' }}>
        <Container maxWidth="lg">

          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography
              variant="overline"
              color="primary"
              fontWeight={700}
              letterSpacing={1}
            >
              GROUP FITNESS & WELLNESS
            </Typography>

            <Typography variant="h3" fontWeight={800} color="#0f172a">
              Explore Popular Fitness Classes
            </Typography>

            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mt: 1, maxWidth: 600, mx: 'auto' }}
            >
              Led by certified instructors with limited capacity to ensure
              personalized coaching and safety.
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {classes.slice(0, 3).map((c, index) => {
              const classPhotos = [classImg1, memberWorkoutImg, gymEquipImg];
              const cardPhoto = classPhotos[index % classPhotos.length];
              return (
              <Grid item xs={12} md={4} key={c.id ?? index}>
                <Card sx={{ height: '100%', borderRadius: 4, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 8px 24px rgba(0,0,0,0.06)' }}>
                  <Box
                    component="img"
                    src={cardPhoto}
                    alt={c.name}
                    sx={{
                      width: '100%',
                      height: 180,
                      objectFit: 'cover',
                    }}
                  />
                  <CardContent sx={{ p: 3, flexGrow: 1 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 1
                      }}
                    >
                      <Chip
                        label={c.category?.name || 'Fitness'}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />

                      <Typography variant="caption" color="text.secondary">
                        Max: {c.capacity ?? 'N/A'} members
                      </Typography>
                    </Box>

                    <Typography variant="h6" fontWeight={700} gutterBottom>
                      {c.name || 'Fitness Class'}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 2, minHeight: 40 }}
                    >
                      {c.description || 'Join this fitness class and improve your health.'}
                    </Typography>

                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        color: '#64748b'
                      }}
                    >
                      <AccessTimeIcon fontSize="small" />

                      <Typography variant="caption" fontWeight={600}>
                        Duration: {c.duration_minutes ?? 'N/A'} minutes
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              );
            })}
          </Grid>

          {classes.length === 0 && (
            <Typography
              textAlign="center"
              color="text.secondary"
              sx={{ mt: 3 }}
            >
              No fitness classes are currently available.
            </Typography>
          )}

        </Container>
      </Box>

      {/* Certified Trainers Showcase */}
      <Box id="trainers-section" sx={{ py: 10, bgcolor: '#f8fafc' }}>
        <Container maxWidth="lg">

          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography
              variant="overline"
              color="primary"
              fontWeight={700}
              letterSpacing={1}
            >
              EXPERT COACHING
            </Typography>

            <Typography variant="h3" fontWeight={800} color="#0f172a">
              Meet Our Certified Personal Trainers
            </Typography>
          </Box>

          <Grid container spacing={3} justifyContent="center">
            {trainers.map((t, index) => {
              const trainerName = t.name || 'Trainer';
              const trainerPhotos = [trainerImg1, heroImg, memberWorkoutImg];
              const tPhoto = trainerPhotos[index % trainerPhotos.length];

              return (
                <Grid item xs={12} sm={6} md={4} key={t.id ?? index}>
                  <Card sx={{ textAlign: 'center', p: 3, borderRadius: 4, boxShadow: '0 8px 24px rgba(0,0,0,0.06)', position: 'relative' }}>
                    <Avatar
                      src={tPhoto}
                      sx={{
                        width: 90,
                        height: 90,
                        mx: 'auto',
                        mb: 2,
                        bgcolor: 'primary.main',
                        fontSize: '1.75rem',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        border: '3px solid #2563eb'
                      }}
                    >
                      {trainerName.charAt(0).toUpperCase()}
                    </Avatar>

                    <Typography variant="h6" fontWeight={700}>
                      {trainerName}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="primary"
                      fontWeight={600}
                      gutterBottom
                    >
                      {t.trainer_profile?.specialization ||
                        'Fitness & Conditioning Coach'}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ minHeight: 40 }}
                    >
                      {t.trainer_profile?.bio ||
                        'Dedicated to helping members achieve their strength, posture, and wellness goals.'}
                    </Typography>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {trainers.length === 0 && (
            <Typography
              textAlign="center"
              color="text.secondary"
              sx={{ mt: 3 }}
            >
              Trainer information is currently unavailable.
            </Typography>
          )}

        </Container>
      </Box>

    </Box>
  );
}
