import { createTheme } from '@mui/material/styles';
import { glassColors, glassEffects } from './glassEffects';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: glassColors.primary.main,
      light: glassColors.primary.light,
      dark: glassColors.primary.dark,
    },
    secondary: {
      main: glassColors.secondary.main,
      light: glassColors.secondary.light,
      dark: glassColors.secondary.dark,
    },
    background: {
      default: glassColors.background.default,
      paper: glassColors.background.paper,
    },
    text: {
      primary: glassColors.text.primary,
      secondary: glassColors.text.secondary,
      disabled: glassColors.text.disabled,
    },
    divider: glassColors.divider,
  },

  typography: {
    fontFamily: '"Inter", "Segoe UI", "Roboto", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 600,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 600,
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 600,
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 600,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 600,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
  },

  shape: {
    borderRadius: 12,
  },

  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          ...glassEffects.card,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 12px 48px 0 rgba(0, 0, 0, 0.5)',
          },
        },
      },
    },

    MuiPaper: {
      styleOverrides: {
        root: {
          ...glassEffects.card,
        },
        elevation1: {
          ...glassEffects.subtle,
        },
        elevation2: {
          ...glassEffects.card,
        },
        elevation3: {
          ...glassEffects.elevated,
        },
      },
    },

    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          borderRadius: '10px',
          padding: '10px 24px',
          transition: 'all 0.2s ease',
        },
        contained: {
          background: `linear-gradient(135deg, ${glassColors.primary.main}, ${glassColors.primary.dark})`,
          ...glassEffects.card,
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 24px 0 rgba(99, 102, 241, 0.4)',
          },
        },
        outlined: {
          ...glassEffects.input,
          borderColor: glassColors.glass.border,
          '&:hover': {
            background: glassColors.glass.white,
            borderColor: glassColors.primary.main,
          },
        },
        text: {
          '&:hover': {
            background: glassColors.glass.white,
          },
        },
      },
    },

    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            ...glassEffects.input,
            '& fieldset': {
              borderColor: glassColors.glass.border,
            },
            '&:hover fieldset': {
              borderColor: glassColors.primary.light,
            },
            '&.Mui-focused fieldset': {
              borderColor: glassColors.primary.main,
            },
          },
        },
      },
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          ...glassEffects.elevated,
        },
      },
    },

    MuiAppBar: {
      styleOverrides: {
        root: {
          ...glassEffects.frosted,
          boxShadow: 'none',
          borderBottom: `1px solid ${glassColors.glass.border}`,
        },
      },
    },

    MuiDrawer: {
      styleOverrides: {
        paper: {
          ...glassEffects.card,
          borderRight: `1px solid ${glassColors.glass.border}`,
        },
      },
    },

    MuiChip: {
      styleOverrides: {
        root: {
          ...glassEffects.subtle,
        },
      },
    },

    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          ...glassEffects.card,
          fontSize: '0.875rem',
        },
      },
    },

    MuiMenu: {
      styleOverrides: {
        paper: {
          ...glassEffects.elevated,
        },
      },
    },

    MuiSelect: {
      styleOverrides: {
        root: {
          ...glassEffects.input,
        },
      },
    },

    MuiSwitch: {
      styleOverrides: {
        root: {
          '& .MuiSwitch-track': {
            backgroundColor: glassColors.glass.white,
            opacity: 0.3,
          },
        },
      },
    },
  },
});
