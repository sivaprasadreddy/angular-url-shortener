import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateUserRequest, CreateUserResponse, LoginRequest, LoginResponse } from './models';

interface Auth {
  token: string;
  email: string;
  name: string;
  role: string;
}

const TOKEN_KEY = 'token';
const AUTH_KEY = 'auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiBaseUrl;

  private readonly auth = signal<Auth | null>(readStoredAuth());

  readonly isLoggedIn = computed(() => this.auth() !== null);
  readonly loginUserName = computed(() => this.auth()?.name ?? '');
  readonly isAdmin = computed(() => this.auth()?.role === 'ROLE_ADMIN');

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiBaseUrl}/api/login`, credentials);
  }

  register(request: CreateUserRequest): Observable<CreateUserResponse> {
    return this.http.post<CreateUserResponse>(`${this.apiBaseUrl}/api/users`, request);
  }

  setAuthUser(loginResponse: LoginResponse): void {
    localStorage.setItem(TOKEN_KEY, loginResponse.token);
    localStorage.setItem(AUTH_KEY, JSON.stringify(loginResponse));
    this.auth.set(readStoredAuth());
  }

  logout(): void {
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(TOKEN_KEY);
    this.auth.set(null);
  }

  getAuthToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }
}

function readStoredAuth(): Auth | null {
  const auth = localStorage.getItem(AUTH_KEY);
  if (!auth || !localStorage.getItem(TOKEN_KEY)) {
    return null;
  }
  try {
    return JSON.parse(auth) as Auth;
  } catch {
    return null;
  }
}
