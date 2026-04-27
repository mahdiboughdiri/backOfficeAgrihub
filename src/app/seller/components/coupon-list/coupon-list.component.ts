import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../../../core/api.config';
import { CurrentProfileService } from '../../../services/current-profile.service';

interface Coupon {
  id?: number;
  code: string;
  type: 'PERCENT' | 'FIXED';
  value: number;
  scope: 'ALL_PRODUCTS' | 'SPECIFIC_PRODUCT';
  productId?: number;
  expiresAt?: string;
  active: boolean;
  usageLimit: number;
  usageCount: number;
}

@Component({
  selector: 'app-coupon-list',
  templateUrl: './coupon-list.component.html',
  styleUrls: ['./coupon-list.component.css'],
})
export class CouponListComponent implements OnInit {
  sellerId?: any;
  coupons: Coupon[] = [];
  loading = false;
  message = '';
  messageType = '';
  showForm = false;

  newCoupon: Coupon = this.emptyForm();

  constructor(
    private http: HttpClient,
    private profileService: CurrentProfileService,
  ) {}

  ngOnInit(): void {
    this.profileService.getProfile().subscribe((profile) => {
      this.sellerId = profile.id;
    });
    this.loadCoupons();
  }

  emptyForm(): Coupon {
    return {
      code: '',
      type: 'PERCENT',
      value: 10,
      scope: 'ALL_PRODUCTS',
      active: true,
      usageLimit: 100,
      usageCount: 0,
    };
  }

  loadCoupons(): void {
    this.loading = true;
    this.http
      .get<
        Coupon[]
      >(`${API_BASE_URL}/marketplace/coupon/seller/${this.sellerId}`)
      .subscribe({
        next: (data) => {
          this.coupons = data;
          this.loading = false;
        },
        error: () => (this.loading = false),
      });
  }

  createCoupon(): void {
    if (!this.newCoupon.code.trim()) {
      this.showMsg('Enter a coupon code ⚠️', 'error');
      return;
    }
    this.http
      .post<Coupon>(
        `${API_BASE_URL}/marketplace/coupon/create/${this.sellerId}`,
        this.newCoupon,
      )
      .subscribe({
        next: () => {
          this.showMsg('Coupon created ✅', 'success');
          this.newCoupon = this.emptyForm();
          this.showForm = false;
          this.loadCoupons();
        },
        error: () => this.showMsg('Error creating coupon ❌', 'error'),
      });
  }

  toggle(coupon: Coupon): void {
    this.http
      .put<Coupon>(`${API_BASE_URL}/marketplace/coupon/toggle/${coupon.id}`, {})
      .subscribe({
        next: (updated) => {
          coupon.active = updated.active;
          this.showMsg(
            `Coupon ${updated.active ? 'activated' : 'deactivated'} ✅`,
            'success',
          );
        },
        error: () => this.showMsg('Error ❌', 'error'),
      });
  }

  generateCode(): void {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    this.newCoupon.code = Array(8)
      .fill('')
      .map(() => chars[Math.floor(Math.random() * chars.length)])
      .join('');
  }

  showMsg(msg: string, type: string): void {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => (this.message = ''), 3000);
  }
}
