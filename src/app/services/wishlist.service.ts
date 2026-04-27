import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../core/api.config';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private url = `${API_BASE_URL}/marketplace/wishlist`;
  buyerId = 1;

  constructor(private http: HttpClient) {}

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(`${this.url}/${this.buyerId}`);
  }

  add(productId: number): Observable<any> {
    return this.http.post(`${this.url}/add/${this.buyerId}/${productId}`, {});
  }

  remove(productId: number): Observable<any> {
    return this.http.delete(`${this.url}/remove/${this.buyerId}/${productId}`);
  }

  check(productId: number): Observable<any> {
    return this.http.get(`${this.url}/check/${this.buyerId}/${productId}`);
  }
}