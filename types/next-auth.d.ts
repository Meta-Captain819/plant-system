import 'next-auth';

declare module 'next-auth' {
  interface User {
    id: string;
    role: 'ADMIN' | 'EDITOR';
  }

  interface Session {
    user: {
      id: string;
      email: string;
      role: 'ADMIN' | 'EDITOR';
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: 'ADMIN' | 'EDITOR';
  }
}
