export interface JwtAccessPayload {
  sub: string;
  username: string;
  email: string;
  role: 'ADMIN' | 'TEACHER';
}

export interface JwtRefreshPayload {
  sub: string;
  token_version: number;
}
