import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface Prediction {
  year: number;
  price: number;
}

interface PredictionResult {
  item: string;
  country: string;
  base_year: number;
  base_price: number;
  predictions: Prediction[];
  variations: number[];
  variation_totale: number;
  tendance_globale: string;
}

@Component({
  selector: 'app-price-prediction',
  templateUrl: './price-prediction.component.html',
  styleUrls: ['./price-prediction.component.css'],
})
export class PricePredictionComponent implements OnInit {
  Math = Math;
  // Meta
  countries: string[] = [];
  items: string[] = [];

  // Form
  form = {
    area_name: '',
    item_name: '',
    base_year: 2023,
    num_future: 3,
    price_minus2: null as number | null,
    price_minus1: null as number | null,
    base_price: null as number | null,
  };

  // State
  loading = false;
  result: PredictionResult | null = null;
  error = '';

  readonly FLASK_URL = 'http://localhost:5000';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadMeta();
  }

  loadMeta(): void {
    this.http.get<any>(`${this.FLASK_URL}/api/meta`).subscribe({
      next: (data) => {
        this.countries = data.countries;
        this.items = data.items;
      },
      error: () => {
        this.error =
          'Cannot connect to AI service. Make sure Flask is running on port 5000.';
      },
    });
  }

  predict(): void {
    if (
      !this.form.area_name ||
      !this.form.item_name ||
      !this.form.price_minus2 ||
      !this.form.price_minus1 ||
      !this.form.base_price
    ) {
      this.error = 'Please fill all fields.';
      return;
    }

    this.loading = true;
    this.result = null;
    this.error = '';

    this.http
      .post<PredictionResult>(`${this.FLASK_URL}/api/predict/price`, this.form)
      .subscribe({
        next: (data) => {
          this.result = data;
          this.loading = false;
        },
        error: (err) => {
          this.error =
            err.error?.error || 'Prediction failed. Please try again.';
          this.loading = false;
        },
      });
  }

  getRecommendation(): string {
    if (!this.result) return '';
    const t = this.result.tendance_globale;
    const v = this.result.variation_totale;
    if (t === 'hausse') {
      return `Market trend is bullish (+${v}%). Consider gradually increasing your selling price to maximize revenue.`;
    } else if (t === 'baisse') {
      return `Market trend is bearish (${v}%). Consider locking in contracts now at current prices before the decline.`;
    }
    return `Market is stable (${v}%). Current pricing strategy is appropriate.`;
  }

  getTrendColor(): string {
    if (!this.result) return '#9ab89d';
    return this.result.tendance_globale === 'hausse'
      ? '#2C5F2D'
      : this.result.tendance_globale === 'baisse'
        ? '#c62828'
        : '#C9A84C';
  }

  getTrendLabel(): string {
    if (!this.result) return '';
    return this.result.tendance_globale === 'hausse'
      ? 'Bullish'
      : this.result.tendance_globale === 'baisse'
        ? 'Bearish'
        : 'Stable';
  }

  reset(): void {
    this.result = null;
    this.error = '';
    this.form = {
      area_name: '',
      item_name: '',
      base_year: 2023,
      num_future: 3,
      price_minus2: null,
      price_minus1: null,
      base_price: null,
    };
  }
}
