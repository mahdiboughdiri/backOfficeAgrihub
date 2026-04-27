import { Component, OnInit, AfterViewInit } from '@angular/core';
import { ProductService } from '../../../services/product.service';
import { OrderService } from '../../../services/order.service';
import { Product } from '../../../models/product.model';
import { Order } from '../../../models/order.model';
import { Chart, registerables } from 'chart.js';
import { CurrentProfileService } from '../../../services/current-profile.service';
Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  sellerId?: any;
  products: Product[] = [];
  orders: Order[] = [];
  totalProducts = 0;
  totalOrders = 0;
  pendingOrders = 0;
  lowStockProducts = 0;
  totalRevenue = 0;
  deliveredOrders = 0;
  conversionRate = 0;
  avgOrderValue = 0;
  revenueGrowth = 0;
  orderGrowth = 0;
  criticalStockProducts: Product[] = [];
  activityTimeline: {
    icon: string;
    text: string;
    time: string;
    type: string;
  }[] = [];

  private revenueChart: Chart | null = null;
  private statusChart: Chart | null = null;
  private topProductsChart: Chart | null = null;

  constructor(
    private productService: ProductService,
    private orderService: OrderService,
    private profileService: CurrentProfileService,
  ) {}

  ngOnInit(): void {
    this.profileService.getProfile().subscribe((profile) => {
      this.sellerId = profile.id;
    });
    this.loadProducts();
    this.loadOrders();
  }

  loadProducts(): void {
    this.productService.getBySeller(this.sellerId).subscribe({
      next: (data) => {
        this.products = data;
        this.totalProducts = data.length;
        this.lowStockProducts = data.filter(
          (p) => p.stockQuantity !== undefined && p.stockQuantity < 5,
        ).length;
        this.criticalStockProducts = data.filter(
          (p) =>
            p.stockQuantity !== undefined &&
            p.stockQuantity < 5 &&
            p.status === 'ACTIVE',
        );
      },
      error: (err) => console.error(err),
    });
  }

  loadOrders(): void {
    this.orderService.getBySeller(this.sellerId).subscribe({
      next: (data: any[]) => {
        this.orders = data;
        this.totalOrders = data.length;
        this.pendingOrders = data.filter((o) => o.status === 'PENDING').length;
        this.deliveredOrders = data.filter(
          (o) => o.status === 'DELIVERED',
        ).length;
        this.totalRevenue = data
          .filter((o) => o.status === 'DELIVERED')
          .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

        setTimeout(() => {
          this.buildRevenueChart(data);
          this.buildStatusChart(data);
          this.buildTopProductsChart(data);
        }, 100);
        this.conversionRate =
          this.totalOrders > 0
            ? parseFloat(
                ((this.deliveredOrders / this.totalOrders) * 100).toFixed(1),
              )
            : 0;

        this.avgOrderValue =
          this.deliveredOrders > 0
            ? parseFloat((this.totalRevenue / this.deliveredOrders).toFixed(2))
            : 0;
        this.calculateGrowth(data);
        this.buildTimeline(data);
      },
      error: (err) => console.error(err),
    });
  }
  today = new Date();
  calculateGrowth(orders: any[]): void {
    const now = new Date();
    const thisMonth = orders.filter((o) => {
      const d = new Date(o.createdAt);
      return (
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      );
    });
    const lastMonth = orders.filter((o) => {
      const d = new Date(o.createdAt);
      const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return (
        d.getMonth() === lm.getMonth() && d.getFullYear() === lm.getFullYear()
      );
    });

    const thisRevenue = thisMonth
      .filter((o) => o.status === 'DELIVERED')
      .reduce((s, o) => s + (o.totalAmount || 0), 0);
    const lastRevenue = lastMonth
      .filter((o) => o.status === 'DELIVERED')
      .reduce((s, o) => s + (o.totalAmount || 0), 0);

    this.revenueGrowth =
      lastRevenue > 0
        ? parseFloat(
            (((thisRevenue - lastRevenue) / lastRevenue) * 100).toFixed(1),
          )
        : 0;

    this.orderGrowth =
      lastMonth.length > 0
        ? parseFloat(
            (
              ((thisMonth.length - lastMonth.length) / lastMonth.length) *
              100
            ).toFixed(1),
          )
        : 0;
  }

  buildTimeline(orders: any[]): void {
    const events: any[] = [];

    orders.slice(0, 10).forEach((o) => {
      events.push({
        icon:
          o.status === 'PENDING'
            ? '🔔'
            : o.status === 'DELIVERED'
              ? '✅'
              : o.status === 'CANCELLED'
                ? '❌'
                : '📦',
        text: `Order ${o.orderNumber} — ${o.status}`,
        time: new Date(o.createdAt).toLocaleDateString('fr-TN'),
        type: o.status?.toLowerCase(),
      });
    });

    this.products.slice(0, 3).forEach((p) => {
      if (p.stockQuantity !== undefined && p.stockQuantity < 5) {
        events.push({
          icon: '⚠️',
          text: `Low stock: ${p.name} (${p.stockQuantity} left)`,
          time: 'Now',
          type: 'warning',
        });
      }
    });

    this.activityTimeline = events
      .sort((a, b) => (a.time > b.time ? -1 : 1))
      .slice(0, 6);
  }

  goToEditProduct(id: number): void {
    // navigation vers edit product
    window.location.href = `/seller/products/edit/${id}`;
  }

  buildRevenueChart(orders: any[]): void {
    // Derniers 7 jours
    const days: string[] = [];
    const revenues: number[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString('fr-TN', {
        day: '2-digit',
        month: '2-digit',
      });
      days.push(label);

      const dayRevenue = orders
        .filter((o) => {
          if (o.status !== 'DELIVERED' || !o.createdAt) return false;
          const orderDate = new Date(o.createdAt);
          return orderDate.toDateString() === d.toDateString();
        })
        .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

      revenues.push(dayRevenue);
    }

    const ctx = document.getElementById('revenueChart') as HTMLCanvasElement;
    if (!ctx) return;
    if (this.revenueChart) this.revenueChart.destroy();

    this.revenueChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: days,
        datasets: [
          {
            label: 'Revenue (DT)',
            data: revenues,
            borderColor: '#2C5F2D',
            backgroundColor: 'rgba(44,95,45,0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#2C5F2D',
            pointRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f0f0f0' } },
          x: { grid: { display: false } },
        },
      },
    });
  }

  buildStatusChart(orders: any[]): void {
    const statuses = [
      'PENDING',
      'CONFIRMED',
      'PREPARING',
      'SHIPPED',
      'DELIVERED',
      'CANCELLED',
    ];
    const counts = statuses.map(
      (s) => orders.filter((o) => o.status === s).length,
    );
    const colors = [
      '#f59e0b',
      '#1565c0',
      '#7b1fa2',
      '#2e7d32',
      '#1b5e20',
      '#c62828',
    ];

    const ctx = document.getElementById('statusChart') as HTMLCanvasElement;
    if (!ctx) return;
    if (this.statusChart) this.statusChart.destroy();

    this.statusChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: statuses,
        datasets: [
          {
            data: counts,
            backgroundColor: colors,
            borderWidth: 2,
            borderColor: '#fff',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 1.5,
        plugins: {
          legend: { position: 'bottom', labels: { font: { size: 11 } } },
        },
        cutout: '65%',
      },
    });
  }

  buildTopProductsChart(orders: any[]): void {
    const productCount: { [name: string]: number } = {};

    orders.forEach((order) => {
      (order.items || []).forEach((item: any) => {
        const name = item.productName || 'Unknown';
        productCount[name] = (productCount[name] || 0) + (item.quantity || 1);
      });
    });

    const sorted = Object.entries(productCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const ctx = document.getElementById(
      'topProductsChart',
    ) as HTMLCanvasElement;
    if (!ctx) return;
    if (this.topProductsChart) this.topProductsChart.destroy();

    this.topProductsChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: sorted.map(([name]) => name),
        datasets: [
          {
            label: 'Units sold',
            data: sorted.map(([, count]) => count),
            backgroundColor: '#C9A84C',
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f0f0f0' } },
          x: { grid: { display: false } },
        },
      },
    });
  }
}
