const es = {
  brand: 'News Reader',
  login: {
    title: 'Iniciar sesión',
    subtitle: 'Bienvenido de vuelta',
    emailLabel: 'Email',
    emailPlaceholder: 'tu@email.com',
    passwordLabel: 'Contraseña',
    passwordPlaceholder: '••••••••',
    submit: 'Entrar',
    submitting: 'Entrando...',
    showPassword: 'Mostrar contraseña',
    hidePassword: 'Ocultar contraseña',
    demoTitle: 'Credenciales de prueba',
    tagline: 'Mantenete informado, fácil.',
    or: 'o',
    guest: 'Continuar como invitado',
    termsLead: 'Al continuar aceptás nuestros',
    termsLink: 'Términos de Servicio',
    termsAnd: 'y la',
    privacyLink: 'Política de Privacidad',
    errors: {
      required: 'Campo obligatorio',
      invalidEmail: 'Email inválido',
      minPassword: 'Mínimo 6 caracteres',
      invalidCredentials: 'Credenciales inválidas',
    },
  },
  home: {
    greeting: 'Hola, {{name}}',
  },
  common: {
    retry: 'Reintentar',
    logout: 'Cerrar sesión',
    loading: 'Cargando...',
  },
};

export default es;
export type Dictionary = typeof es;
