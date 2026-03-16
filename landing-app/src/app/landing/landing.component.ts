import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OKTA_AUTH } from '@okta/okta-angular';
import { OktaAuth } from '@okta/okta-auth-js';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css']
})
export class LandingComponent implements OnInit {
  selectedApp = '';
  userName = '';
  userEmail = '';

  constructor(@Inject(OKTA_AUTH) private oktaAuth: OktaAuth) {}

  async ngOnInit() {
    const userInfo = await this.oktaAuth.getUser();
    this.userName = userInfo?.name || userInfo?.email || 'User';
    this.userEmail = userInfo?.email || '';
  }

  navigate() {
    if (this.selectedApp === 'market-connect') {
      window.location.href = 'http://localhost:4201';
    } else if (this.selectedApp === 'admin-console-old') {
      window.location.href = 'http://localhost:4202';
    }
  }
}
