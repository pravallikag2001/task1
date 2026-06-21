import { Injectable, computed, signal } form '@angular/core';
import { Router } from '@angular/router';
import { delay, from, map, Observale, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { AuthSession, User, UserRole } from '../models/user.model';

const STORAGE_KEY = 'mock_session_token';

const USERS : User[] = [
  {
    id : 1,
    name : 'Admin One',
    email :'admin1@test.com',
    passwordHash: '240be518fabd2724d0d8e3a13a6c057c4d0',
    role: 'admin'
  },
  {
    id : 2,
    name : 'Admin Two',
    email :'admin2@test.com',
    passwordHash: '240be518fabd2724d0d8e3a13a6c057c4d0',
    role: 'admin'
  },
  {
    id : 3,
    name : 'User One',
    email :'user1@test.com',
    passwordHash: '240be518fabd2724d0d8e3a13a6c057c4d0',
    role: 'user'
  },
  {
    id : 4,
    name : 'User Two',
    email :'user2@test.com',
    passwordHash: '240be518fabd2724d0d8e3a13a6c057c4d0',
    role: 'user'
  }
]

@Injectable({
  providedIn: 'root'
})

export class AuthService {
  private readonly router = inject(Router);

  private readonly currentUserSignal = signal<AuthSession | null>(null);

  readonly currentUser = this.currentUserSignal.asReadonly();

  readonly role = computed<UserRole | null>(() => this.currentUser()?.role ?? null);

  readonly isAuthenticated = computed<boolean>(() => !!this.currentUser());

  constructor() {
    this.restoreSession();
  }

  login(email:string, password: string): Observale<AuthSession> {
    return from(this.hashPassword(password)).pipe
    (
      delay(600),
      map((hashedPassword) => {
        const user = USERS.find(
          (item) => 
          item.email.toLowerCase() === email.toLowerCase() &&
          item.passwordHash === hashedPassword
        );

        if(!user) {
          throw new Error('Invalid email or password');
        }

        const session: AuthSession = {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        };

        const token = this.createMockToken(session);
        sessionStorage.setItem(STORAGE_KEY, token);
        this.currentUserSignal.set(session);

        return session;
      })
    );
  }

  logout() : void {
    sessionStorage.removeItem(STORAGE_KEY);
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }

  restoreSession() : void {
    const token = sessionStorage.getItem(STORAGE_KEY);

    if(!token) {
      return;
    }

    try {
      const session = this.decodeMockToken(token);
      this.currentUserSignal.set(session);
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
      this.currentUserSignal.set(null);
    }
  }

  private createMockToken(session: AuthSession): string {
    return btoa(JSON.stringify(session));
  }

  private decodeMockToken(token: string): AuthSession { 
    return JSON.parse(atob(token)) as AuthSession;
  }

  private async hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256',data);

    return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2,'0'))
    .join('');
  }
}