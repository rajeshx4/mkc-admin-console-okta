import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OKTA_AUTH } from '@okta/okta-angular';
import { OktaAuth } from '@okta/okta-auth-js';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = '';
  isLoading = false;

  constructor(@Inject(OKTA_AUTH) private oktaAuth: OktaAuth) {}

  async onSubmit() {
    this.errorMessage = '';
    this.isLoading = true;
    try {
      const transaction = await this.oktaAuth.signInWithCredentials({
        username: this.username,
        password: this.password
      });
      if (transaction.status === 'SUCCESS') {
        await this.oktaAuth.handleLoginRedirect();
      }
    } catch (err: any) {
      this.errorMessage = err.message || 'Invalid username or password.';
    } finally {
      this.isLoading = false;
    }
  }

  async loginWithSSO() {
    await this.oktaAuth.signInWithRedirect({
      originalUri: 'http://localhost:4203'
    });
  }
}
