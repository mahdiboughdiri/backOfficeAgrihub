import { Injectable } from '@angular/core';
import { Product } from '../models/product.model';

export interface CartItem {
  product: Product;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cart: CartItem[] = [];
  private readonly STORAGE_KEY = 'agrihub_cart';

  constructor() {
    this.loadFromLocalStorage();
  }

  // Ajouter un produit
  addItem(product: Product, quantity: number = 1): void {
    // Normaliser le produit avant stockage
    const normalizedProduct = {
      ...product,
      price: Number(product.price),
      stockQuantity: Number(product.stockQuantity),
      id: Number(product.id)
    };
    
    const existing = this.cart.find(item => item.product.id === normalizedProduct.id);
    
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.cart.push({ product: normalizedProduct, quantity });
    }
    
    this.saveToLocalStorage();
    console.log('Cart after add:', this.cart);
  }

  // Retirer un produit
  removeItem(productId: number): void {
    this.cart = this.cart.filter(item => item.product.id !== productId);
    this.saveToLocalStorage();
  }

  // Mettre à jour la quantité
  updateQuantity(productId: number, quantity: number): void {
    const item = this.cart.find(item => item.product.id === productId);
    
    if (item) {
      if (quantity <= 0) {
        this.removeItem(productId);
      } else {
        item.quantity = quantity;
        this.saveToLocalStorage();
      }
    }
  }

  // Vider le panier
  clearCart(): void {
    this.cart = [];
    this.saveToLocalStorage();
  }

  // Obtenir tous les items
  getItems(): CartItem[] {
    return this.cart;
  }

  // Nombre total d'articles (quantité)
  getItemCount(): number {
    return this.cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  // Total du panier
  getTotal(): number {
    return this.cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  }

  // Sauvegarder dans localStorage
  private saveToLocalStorage(): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.cart));
  }

  // Charger depuis localStorage
  private loadFromLocalStorage(): void {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        this.cart = JSON.parse(saved);
      } catch (e) {
        console.error('Error loading cart from localStorage', e);
        this.cart = [];
      }
    }else {
    this.cart = [];
  }
  }
}