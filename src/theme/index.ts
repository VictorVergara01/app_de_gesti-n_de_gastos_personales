import { ColorSchemeName } from 'react-native';

export const palette = {
  primary: '#4F46E5', // Indigo 600
  secondary: '#10B981', // Emerald 500
  backgroundLight: '#F8FAFC', // Slate 50
  surfaceLight: '#FFFFFF',
  textLight: '#0F172A', // Slate 900
  textMutedLight: '#64748B', // Slate 500
  borderLight: '#E2E8F0', // Slate 200
  
  backgroundDark: '#0F172A', // Slate 900
  surfaceDark: '#1E293B', // Slate 800
  textDark: '#F8FAFC', // Slate 50
  textMutedDark: '#94A3B8', // Slate 400
  borderDark: '#334155', // Slate 700
  
  danger: '#EF4444', // Red 500
  warning: '#F59E0B', // Amber 500
  success: '#10B981', // Emerald 500
};

export const getTheme = (systemTheme: ColorSchemeName) => {
  const isDark = systemTheme === 'dark';
  
  return {
    isDark,
    colors: {
      primary: palette.primary,
      secondary: palette.secondary,
      background: isDark ? palette.backgroundDark : palette.backgroundLight,
      surface: isDark ? palette.surfaceDark : palette.surfaceLight,
      text: isDark ? palette.textDark : palette.textLight,
      textMuted: isDark ? palette.textMutedDark : palette.textMutedLight,
      border: isDark ? palette.borderDark : palette.borderLight,
      danger: palette.danger,
      warning: palette.warning,
      success: palette.success,
    },
    spacing: {
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
      xxl: 48,
    },
    borderRadius: {
      sm: 8,
      md: 12,
      lg: 16,
      xl: 24,
      pill: 9999,
    }
  };
};
