import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private toastSubject = new Subject<any>();
  
  toast$ = this.toastSubject.asObservable();

  show(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') {
    this.toastSubject.next({ message, type });
    
    // Auto-hide après 5 secondes
    setTimeout(() => {
      this.clear();
    }, 5000);
  }

  clear() {
    this.toastSubject.next(null);
  }
}