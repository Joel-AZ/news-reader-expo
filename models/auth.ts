export type Credentials = {
  email: string;
  password: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
};

export type MockUser = User & { password: string };

export type AuthStatus = 'idle' | 'loading' | 'error';
