import type { Dictionary } from './es';

const en: Dictionary = {
  brand: 'News Reader',
  login: {
    title: 'Sign in',
    subtitle: 'Welcome back',
    emailLabel: 'Email',
    emailPlaceholder: 'you@email.com',
    passwordLabel: 'Password',
    passwordPlaceholder: '••••••••',
    submit: 'Sign in',
    submitting: 'Signing in...',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    demoTitle: 'Test credentials',
    tagline: 'Stay informed, simply.',
    or: 'or',
    guest: 'Continue as guest',
    termsLead: 'By continuing you agree to our',
    termsLink: 'Terms of Service',
    termsAnd: 'and',
    privacyLink: 'Privacy Policy',
    errors: {
      required: 'Required field',
      invalidEmail: 'Invalid email',
      minPassword: 'Min 6 characters',
      invalidCredentials: 'Invalid credentials',
    },
  },
  home: {
    greeting: 'Hello, {{name}}',
  },
  common: {
    retry: 'Retry',
    logout: 'Sign out',
    loading: 'Loading...',
  },
};

export default en;
