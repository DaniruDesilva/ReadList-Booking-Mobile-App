export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

export interface LoginRequestDto {
  username: string;
  password: string;
  expiresInMins?: number;
}

export interface LoginResponseDto extends AuthUser {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterRequestDto {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

export interface RegisterResponseDto {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
}
