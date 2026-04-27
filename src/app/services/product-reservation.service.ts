import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../core/api.config';

@Injectable({ providedIn: 'root' })
export class ProductReservationService {
  private url = `${API_BASE_URL}/marketplace/reservations`;

  constructor(private http: HttpClient) {}

  createReservation(buyerId: number, productId: number): Observable<any> {
    return this.http.post(`${this.url}/create/${buyerId}/${productId}`, {});
  }

  cancelReservation(reservationId: number, buyerId: number): Observable<any> {
    return this.http.delete(`${this.url}/cancel/${reservationId}/${buyerId}`);
  }

  checkReservation(buyerId: number, productId: number): Observable<{
    hasReservation: boolean;
    waitingCount: number;
  }> {
    return this.http.get<{ hasReservation: boolean; waitingCount: number }>(
      `${this.url}/check/${buyerId}/${productId}`
    );
  }

  getWaitingCount(productId: number): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(`${this.url}/count/${productId}`);
  }
}