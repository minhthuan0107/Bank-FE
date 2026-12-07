import { Injectable, signal, computed } from '@angular/core';

/**
 * The refresh token lives in an HttpOnly cookie set by the server, so it is never stored here.
 */
@Injectable({
  providedIn: 'root',
})
export class AuthStore {
  // ===== state =====
  private readonly _accessToken = signal<string | null>(localStorage.getItem('accessToken'));
  private readonly _publicId = signal<string | null>(localStorage.getItem('publicId'));

  // ===== selectors =====
  readonly isAuthenticated = computed(() => !!this._accessToken());
  readonly accessToken = computed(() => this._accessToken());
  readonly publicId = computed(() => this._publicId() || '');

  constructor() {
    // Older versions kept the refresh token here; remove any leftover copy.
    localStorage.removeItem('refreshToken');
  }

  // ===== actions =====
  setAccessToken(accessToken: string) {
    this._accessToken.set(accessToken);
    localStorage.setItem('accessToken', accessToken);
  }

  clearAuth() {
    this._accessToken.set(null);
    localStorage.removeItem('accessToken');
  }
}
