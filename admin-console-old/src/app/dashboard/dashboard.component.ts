import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OKTA_AUTH } from '@okta/okta-angular';
import { OktaAuth } from '@okta/okta-auth-js';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  user: any = null;
  isLoading = true;

  constructor(
    @Inject(OKTA_AUTH) private oktaAuth: OktaAuth,
    private router: Router
  ) {}

  async ngOnInit() {
    const userInfo = await this.oktaAuth.getUser();
    this.user = userInfo;
    this.isLoading = false;
  }

  async logout() {
    await this.oktaAuth.signOut({
      postLogoutRedirectUri: 'http://localhost:4200'
    });
  }

  goBack() {
    window.location.href = 'http://localhost:4203';
  }
}
