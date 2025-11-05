// Glassmorphism effects for the application
// Based on frosted glass design aesthetic

export const glassEffects = {
  // Standard glass card
  card: {
    background: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(20px) saturate(180%)',
    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
    borderRadius: '16px',
  },

  // Elevated glass (for modals, popovers)
  elevated: {
    background: 'rgba(255, 255, 255, 0.08)',
    backdropFilter: 'blur(30px) saturate(180%)',
    WebkitBackdropFilter: 'blur(30px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    boxShadow: '0 16px 64px 0 rgba(0, 0, 0, 0.5)',
    borderRadius: '20px',
  },

  // Subtle glass (for backgrounds)
  subtle: {
    background: 'rgba(255, 255, 255, 0.02)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '12px',
  },

  // Frosted glass (for overlays)
  frosted: {
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(40px) saturate(200%)',
    WebkitBackdropFilter: 'blur(40px) saturate(200%)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  },

  // Input glass
  input: {
    background: 'rgba(255, 255, 255, 0.03)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '10px',
    '&:focus': {
      background: 'rgba(255, 255, 255, 0.05)',
      border: '1px solid rgba(99, 102, 241, 0.5)',
    },
  },

  // Button glass
  button: {
    background: 'rgba(99, 102, 241, 0.2)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(99, 102, 241, 0.3)',
    borderRadius: '10px',
    '&:hover': {
      background: 'rgba(99, 102, 241, 0.3)',
      boxShadow: '0 8px 24px 0 rgba(99, 102, 241, 0.4)',
    },
  },
};

// Glass colors
export const glassColors = {
  // Primary colors with transparency
  primary: {
    main: 'rgba(99, 102, 241, 0.85)', // Indigo
    light: 'rgba(129, 140, 248, 0.85)',
    dark: 'rgba(79, 70, 229, 0.85)',
    glass: 'rgba(99, 102, 241, 0.1)',
  },
  secondary: {
    main: 'rgba(236, 72, 153, 0.85)', // Pink
    light: 'rgba(244, 114, 182, 0.85)',
    dark: 'rgba(219, 39, 119, 0.85)',
    glass: 'rgba(236, 72, 153, 0.1)',
  },
  background: {
    default: 'rgba(15, 23, 42, 1)', // Dark slate
    paper: 'rgba(30, 41, 59, 0.6)', // Semi-transparent
    glass: 'rgba(255, 255, 255, 0.05)',
    glassDark: 'rgba(0, 0, 0, 0.2)',
  },
  text: {
    primary: 'rgba(248, 250, 252, 0.95)',
    secondary: 'rgba(203, 213, 225, 0.85)',
    disabled: 'rgba(148, 163, 184, 0.6)',
  },
  divider: 'rgba(255, 255, 255, 0.1)',
  glass: {
    white: 'rgba(255, 255, 255, 0.1)',
    light: 'rgba(255, 255, 255, 0.05)',
    dark: 'rgba(0, 0, 0, 0.2)',
    border: 'rgba(255, 255, 255, 0.2)',
  },
};

// Animation variants for framer-motion
export const glassAnimations = {
  fadeIn: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4 },
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.3 },
  },
  slideInLeft: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.4 },
  },
  slideInRight: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.4 },
  },
  hover: {
    y: -4,
    scale: 1.01,
    transition: { duration: 0.2 },
  },
};
