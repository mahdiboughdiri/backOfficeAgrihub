import { Component, OnInit } from '@angular/core';
import { OrderService } from '../../services/order.service';
import { Order } from '../../models/order.model';
import { Router } from '@angular/router';
import { CurrentProfileService } from '../../services/current-profile.service';
import {KeycloakService} from '../../services/keycloak.service'

@Component({
  selector: 'app-seller-layout',
  templateUrl: './seller-layout.component.html',
  styleUrls: ['./seller-layout.component.css'],
})
export class SellerLayoutComponent implements OnInit {
  pendingCount = 0;
  sidebarCollapsed = false;

  seller = {
    id: 1,
    name: 'Mariem Jlassi',
    farmName: 'Ferme El Khir',
    region: 'Bizerte',
    avatar: null,
    email: 'mariem@agrihub.tn',
  };

  constructor(
    private orderService: OrderService,
    private router: Router,
    private profileService: CurrentProfileService,
    private keycloakService : KeycloakService
  ) {}

  ngOnInit(): void {
    this.profileService.getProfile().subscribe({
      next: (profile) => {
        if (profile) {
          this.seller.id = profile.id!;
          this.loadPendingCount();
        } else {
          console.warn('No profile found, using default seller info');
        }
      },
    });

    this.loadPendingCount();
  }

  loadPendingCount(): void {
    this.orderService.getBySeller(this.seller.id).subscribe({
      next: (orders: Order[]) => {
        this.pendingCount = orders.filter(
          (o: Order) => o.status === 'PENDING',
        ).length;
      },
      error: (err: Error) => {
        console.error('Failed to load pending count', err);
      },
    });
  }

  getInitials(): string {
    return this.seller.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  logout(): void {
    this.keycloakService.logout()
      .catch(err => console.error('Logout failed', err));
  }
}
