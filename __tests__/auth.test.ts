import { useAuthStore } from '@/stores/auth';

describe('authStore', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      status: 'idle',
      error: null,
      registeredUsers: [],
    });
  });

  it('login with valid mock credentials succeeds', async () => {
    const ok = await useAuthStore.getState().login({
      email: 'demo@news.app',
      password: '123456',
    });
    expect(ok).toBe(true);
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.user?.email).toBe('demo@news.app');
    expect(state.error).toBe(null);
  });

  it('login with invalid credentials sets error key', async () => {
    const ok = await useAuthStore.getState().login({
      email: 'demo@news.app',
      password: 'wrong',
    });
    expect(ok).toBe(false);
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.error).toBe('login.errors.invalidCredentials');
  });

  it('register creates and authenticates a new user', async () => {
    const ok = await useAuthStore.getState().register({
      name: 'New User',
      email: 'new@news.app',
      password: 'pw1234',
    });
    expect(ok).toBe(true);
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.user?.email).toBe('new@news.app');
    expect(state.registeredUsers).toHaveLength(1);
  });

  it('register rejects duplicate email', async () => {
    await useAuthStore.getState().register({
      name: 'A',
      email: 'dup@news.app',
      password: '111111',
    });
    useAuthStore.setState({ user: null, isAuthenticated: false });

    const ok = await useAuthStore.getState().register({
      name: 'B',
      email: 'dup@news.app',
      password: '222222',
    });
    expect(ok).toBe(false);
    expect(useAuthStore.getState().error).toBe('register.errors.emailTaken');
  });

  it('logout clears auth state', async () => {
    await useAuthStore.getState().login({
      email: 'demo@news.app',
      password: '123456',
    });
    useAuthStore.getState().logout();
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBe(null);
  });

  it('clearError nulls the error key', () => {
    useAuthStore.setState({ error: 'login.errors.invalidCredentials' });
    useAuthStore.getState().clearError();
    expect(useAuthStore.getState().error).toBe(null);
  });
});
