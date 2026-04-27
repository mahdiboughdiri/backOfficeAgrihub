import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { UserProfile } from '../models/user-profile.model';
import { BehaviorSubject } from 'rxjs';
import { AiReview } from '../models/user-intelligence.model';

@Injectable({
  providedIn: 'root',
})
export class CurrentProfileService {
  private readonly profileUrl = 'http://localhost:8080/AgriLink/api/profile/me';
  private cachedProfile: UserProfile | null = null;
  private readonly baseUrl = 'http://localhost:8080/AgriLink/api/profile';

  private profileSubject = new BehaviorSubject<UserProfile | null>(null);
  profile$ = this.profileSubject.asObservable();

  constructor(private http: HttpClient) { }

  getProfile(forceRefresh = false): Observable<UserProfile> {
    if (!forceRefresh && this.cachedProfile) {
      return of(this.cachedProfile);
    }

    return this.http.get<UserProfile>(this.profileUrl).pipe(
      tap((profile) => {
        this.cachedProfile = profile;
        this.profileSubject.next(profile);
      }),
    );
  }

  loadProfile(): Observable<UserProfile> {
    return this.getProfile();
  }

  getProfileSnapshot(): UserProfile | null {
    return this.cachedProfile;
  }

  getCurrentUserId(): Observable<number> {
    return this.getProfile().pipe(
      map((profile) => {
        if (!profile?.id) {
          throw new Error('Profile ID is missing');
        }
        return profile.id;
      })
    );
  }

  updateProfile(payload: {
    userType: string;
    phone: string;
    address: string;
    region: string;
    organizationName: string;
    activityDescription: string;
  }): Observable<UserProfile> {
    return this.http.put<UserProfile>(this.profileUrl, payload).pipe(
      tap((profile) => {
        this.cachedProfile = profile;
        this.profileSubject.next(profile);
      }),
    );
  }

  reviewDraft(payload: {
    username: string;
    email: string;
    fullName: string;
    userType: string | null;
    phone: string;
    address: string;
    region: string;
    organizationName: string;
    activityDescription: string;
  }): Observable<AiReview> {
    return this.http.post<AiReview>(
      'http://localhost:8080/AgriLink/api/ai/profile/review-draft',
      payload,
    );
  }

  clearCache() {
    this.cachedProfile = null;
    this.profileSubject.next(null);
  }

  // Nouveau endpoint : GET /{id}
  getUserById(id: number): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.baseUrl}/${id}`);
  }

  getUsers(): Observable<UserProfile[]> {
    return this.http.get<UserProfile[]>(this.baseUrl);
  }
}
