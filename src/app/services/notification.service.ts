import { Injectable, NgZone } from '@angular/core';
import { Client, Message } from '@stomp/stompjs';
import { Subject } from 'rxjs';
declare var SockJS: any;

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private stompClient!: Client;
  private productAvailableSubject = new Subject<any>();
  private isConnected = false;

  productAvailable$ = this.productAvailableSubject.asObservable();

  constructor(private ngZone: NgZone) {
    this.connect();
  }

  private connect(): void {
    try {
      this.stompClient = new Client({
        webSocketFactory: () => {
          const SockJSClass = (window as any).SockJS || SockJS;
          return new SockJSClass('http://localhost:8080/AgriLink/ws');
        },
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
        debug: (str) => {
          console.log('STOMP:', str);
        },
        onConnect: () => {
          this.isConnected = true;
          const buyerId = this.getBuyerId();
          console.log('✅ WebSocket connected for user:', buyerId);

          // ← Log ajouté
          const destination = `/topic/product-available-${buyerId}`;
          console.log('📡 Subscribing to:', destination);

          this.stompClient.subscribe(destination, (message: Message) => {
            // ← Log ajouté
            console.log('📨 Raw message received:', message.body);
            try {
              const notification = JSON.parse(message.body);
              this.ngZone.run(() => {
                this.productAvailableSubject.next(notification);
                console.log('📦 Notification reçue:', notification);
              });
            } catch (error) {
              console.error('Error parsing notification:', error);
            }
          });
        },
        onStompError: (frame) => {
          console.error('❌ STOMP error:', frame);
          this.isConnected = false;
        },
        onWebSocketError: (error) => {
          console.error('❌ WebSocket error:', error);
          this.isConnected = false;
        },
        onDisconnect: () => {
          console.log('WebSocket disconnected');
          this.isConnected = false;
        },
      });

      this.stompClient.activate();
    } catch (error) {
      console.error('Error creating WebSocket connection:', error);
    }
  }

  private getBuyerId(): number {
    const userId = localStorage.getItem('userId');
    if (userId) return parseInt(userId, 10);
    console.warn('No userId in localStorage, using default 2');
    return 2;
  }

  disconnect(): void {
    if (this.stompClient && this.isConnected) {
      this.stompClient.deactivate();
      this.isConnected = false;
    }
  }

  isWebSocketConnected(): boolean {
    return this.isConnected;
  }
}
