import { Component, OnInit, Inject } from '@angular/core';
import { OKTA_AUTH } from '@okta/okta-angular';
import { OktaAuth } from '@okta/okta-auth-js';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-callback',
  template: `
    <div class="callback-wrapper">
      <div class="callback-card">
        <ng-container *ngIf="!errorMsg">
          <div class="spinner"></div>
          <h2>Completing Login...</h2>
          <p>Please wait...</p>
        </ng-container>
        <ng-container *ngIf="errorMsg">
          <h2 style="color:#dc3545;">⚠️ Login Failed</h2>
          <p class="error-box">{{ errorMsg }}</p>
          <button (click)="goHome()">← Back to Login</button>
        </ng-container>
      </div>
    </div>
  `,
  styles: [`
    .callback-wrapper {
      display:flex; justify-content:center; align-items:center;
      height:100vh;
      background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);
    }
    .callback-card {
      background:white; padding:40px; border-radius:12px;
      text-align:center; min-width:320px;
      box-shadow:0 10px 30px rgba(0,0,0,0.2);
    }
    h2 { color:#333; margin-bottom:10px; }
    p  { color:#888; font-size:14px; }
    .spinner {
      width:48px; height:48px; border:5px solid #e0e0e0;
      border-top-color:#667eea; border-radius:50%;
      animation:spin 0.9s linear infinite; margin:0 auto 20px;
    }
    @keyframes spin { to { transform:rotate(360deg); } }
    .error-box {
      background:#fff3f3; border:1px solid #f5c6cb;
      border-radius:8px; padding:12px; color:#721c24; font-size:13px; margin:12px 0;
    }
    button {
      margin-top:12px; background:#667eea; color:white;
      border:none; padding:10px 24px; border-radius:8px; cursor:pointer; font-size:14px;
    }
  `]
})
export class CallbackComponent implements OnInit {
  errorMsg = '';

  constructor(
    @Inject(OKTA_AUTH) private oktaAuth: OktaAuth
  ) {}

  async ngOnInit(): Promise<void> {
    try {
      // Check if current URL has code/state params (Okta callback)
      const currentUrl = window.location.href;
      console.log('Callback URL:', currentUrl);

      if (!currentUrl.includes('code=')) {
        console.warn('No code param found in URL');
        window.location.href = '/';
        return;
      }

      // Parse the tokens from the current URL
      const tokenResponse = await this.oktaAuth.token.parseFromUrl();
      console.log('Token response:', tokenResponse);

      const { idToken, accessToken } = tokenResponse.tokens;

      if (idToken) {
        this.oktaAuth.tokenManager.add('idToken', idToken);
        console.log('idToken stored');
      }
      if (accessToken) {
        this.oktaAuth.tokenManager.add('accessToken', accessToken);
        console.log('accessToken stored');
      }

      // Force auth state update
      await this.oktaAuth.authStateManager.updateAuthState();

      // Hard redirect to home to clear the callback URL
      window.location.href = '/';

    } catch (e: any) {
      console.error('Callback error:', e);
      this.errorMsg = e?.message || 'Authentication callback failed.';
    }
  }

  goHome(): void {
    window.location.href = '/';
  }
}
