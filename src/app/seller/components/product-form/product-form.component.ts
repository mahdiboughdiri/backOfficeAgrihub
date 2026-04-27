import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../services/product.service';
import { CategoryService } from '../../../services/category.service';
import { ProductImageService } from '../../../services/product-image.service';
import { Product } from '../../../models/product.model';
import { Category } from '../../../models/category.model';
import { HttpClient } from '@angular/common/http';
import { CurrentProfileService } from '../../../services/current-profile.service';
@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.css'],
})
export class ProductFormComponent implements OnInit {
  sellerId?: any;
  isEditMode = false;
  productId: number | null = null;
  loading = false;
  submitted = false;
  message = '';
  messageType = '';
  imageCount = 0;

  categories: Category[] = [];

  certStatus = 'NOT_SUBMITTED';
  certResult: any = null;
  selectedCertFile: File | null = null;
  certLoading = false;

  verificationSteps = [
    { label: 'Extracting text with Tesseract OCR', status: 'idle' },
    { label: 'Analyzing certification keywords', status: 'idle' },
    { label: 'Cross-checking with USDA database', status: 'idle' },
  ];

  product: Product = {
    name: '',
    description: '',
    price: 0,
    stockQuantity: 0,
    unit: '',
    isBio: false,
    isCertified: false,
    status: 'ACTIVE',
    category: { id: 0, name: '' },
  };

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private productImageService: ProductImageService,
    private router: Router,
    private route: ActivatedRoute,
    private http: HttpClient,
    private profileService: CurrentProfileService,
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.profileService.getProfile().subscribe((profile) => {
      this.sellerId = profile.id;
    });
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.productId = +id;
      this.loadProduct(this.productId);
      this.loadCertStatus();
    }
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (data: Category[]) => (this.categories = data),
      error: (err: Error) => console.error('Error loading categories:', err),
    });
  }

  loadProduct(id: number): void {
    this.loading = true;
    this.productService.getById(id).subscribe({
      next: (data: Product) => {
        this.product = data;
        this.loading = false;
        this.loadImageCount();
      },
      error: (err: Error) => {
        console.error('Error loading product:', err);
        this.loading = false;
        this.showMessage('Failed to load product ❌', 'error');
      },
    });
  }

  loadImageCount(): void {
    if (this.productId) {
      this.productImageService.getByProduct(this.productId).subscribe({
        next: (images: any[]) => {
          this.imageCount = images.length;
        },
        error: (err: Error) => {
          console.error('Error loading image count:', err);
        },
      });
    }
  }

  // ─── Validation ──────────────────────────────

  isNameInvalid(): boolean {
    return (
      this.submitted && (!this.product.name || this.product.name.trim() === '')
    );
  }

  isPriceInvalid(): boolean {
    return this.submitted && (!this.product.price || this.product.price <= 0);
  }

  isStockInvalid(): boolean {
    return (
      this.submitted &&
      (this.product.stockQuantity === undefined ||
        this.product.stockQuantity < 0)
    );
  }

  isUnitInvalid(): boolean {
    return this.submitted && (!this.product.unit || this.product.unit === '');
  }

  isCategoryInvalid(): boolean {
    return (
      this.submitted &&
      (!this.product.category?.id || this.product.category.id === 0)
    );
  }

  isFormValid(): boolean {
    return (
      !!this.product.name &&
      this.product.name.trim() !== '' &&
      !!this.product.price &&
      this.product.price > 0 &&
      this.product.stockQuantity >= 0 &&
      !!this.product.unit &&
      !!this.product.category?.id &&
      this.product.category.id !== 0
    );
  }

  // ─── Actions ─────────────────────────────────

  save(): void {
    this.submitted = true;

    if (!this.isFormValid()) {
      this.showMessage('Please fix the errors below ⚠️', 'error');
      return;
    }

    // Copie propre sans images
    const productToSend: any = {
      id: this.product.id,
      name: this.product.name,
      description: this.product.description,
      price: this.product.price,
      stockQuantity: this.product.stockQuantity,
      unit: this.product.unit,
      isBio: this.product.isBio,
      isCertified: this.product.isCertified,
      status: this.product.status,
      sellerId: this.sellerId,
      category: { id: this.product.category?.id },
    };

    if (this.isEditMode) {
      // MODE ÉDITION — update existant
      this.productService.update(productToSend, this.sellerId).subscribe({
        next: () => {
          this.showMessage('Product updated successfully ✅', 'success');
          this.loadImageCount();
          setTimeout(() => this.router.navigate(['/seller/products']), 1500);
        },
        error: (err: Error) => {
          console.error('Error updating product:', err);
          this.showMessage('Error updating product ❌', 'error');
        },
      });
    } else {
      // MODE CRÉATION — créer puis rester sur la page pour ajouter les images
      this.productService.create(productToSend, this.sellerId).subscribe({
        next: (createdProduct: Product) => {
          this.productId = createdProduct.id ?? null;
          this.isEditMode = true;
          this.product.id = createdProduct.id;
          this.showMessage(
            'Product created ✅ — You can now add images',
            'success',
          );
          this.loadImageCount();
          // Ne pas rediriger — rester sur la page pour permettre l'upload
        },
        error: (err: Error) => {
          console.error('Error creating product:', err);
          this.showMessage('Error creating product ❌', 'error');
        },
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/seller/products']);
  }

  onCategoryChange(event: any): void {
    const selectedId = +event.target.value;
    this.product.category = { id: selectedId, name: '' };
  }

  showMessage(msg: string, type: string): void {
    this.message = msg;
    this.messageType = type;
    setTimeout(() => (this.message = ''), 4000);
  }

  generatingDescription = false;

  async generateDescription(): Promise<void> {
    if (!this.product.name?.trim()) {
      this.showMessage('Enter a product name first ⚠️', 'error');
      return;
    }
    this.generatingDescription = true;

    const prompt = `Write a short professional description (2-3 sentences) for a Tunisian agricultural product called "${this.product.name}"
${this.product.category?.name ? 'Category: ' + this.product.category.name : ''}
${this.product.isBio ? 'Bio product.' : ''}
${this.product.isCertified ? 'Certified.' : ''}
${this.product.price ? 'Price: ' + this.product.price + ' DT.' : ''}
English only. No bullet points. Appealing to buyers.`;

    try {
      const response = await fetch(
        'http://localhost:8080/AgriLink/marketplace/ai/generate-description',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt }),
        },
      );
      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      if (content) this.product.description = content;
      else this.showMessage('No description generated ⚠️', 'error');
    } catch (err) {
      this.showMessage('Error generating description ❌', 'error');
    }

    this.generatingDescription = false;
  }
  goToPricePrediction(): void {
    this.router.navigate(['/seller/price-prediction']);
  }

  loadCertStatus(): void {
    this.http
      .get<any>(
        `http://localhost:8080/AgriLink/marketplace/certification/status/${this.productId}`,
      )
      .subscribe({
        next: (data) => (this.certStatus = data.status),
        error: () => (this.certStatus = 'NOT_SUBMITTED'),
      });
  }

  onCertFileSelected(event: any): void {
    this.selectedCertFile = event.target.files[0] || null;
    this.certResult = null;
    this.verificationSteps.forEach((s) => (s.status = 'idle'));
  }

  async uploadCertification(): Promise<void> {
    if (!this.selectedCertFile || !this.productId) return;
    this.certLoading = true;
    this.certResult = null;

    // Reset steps
    this.verificationSteps.forEach((s) => (s.status = 'idle'));

    // Step 1 — OCR
    this.verificationSteps[0].status = 'loading';
    await this.delay(800);
    this.verificationSteps[0].status = 'done';

    // Step 2 — Keywords
    this.verificationSteps[1].status = 'loading';
    await this.delay(600);
    this.verificationSteps[1].status = 'done';

    // Step 3 — USDA
    this.verificationSteps[2].status = 'loading';

    const formData = new FormData();
    formData.append('file', this.selectedCertFile);

    this.http
      .post<any>(
        `http://localhost:8080/AgriLink/marketplace/certification/verify/${this.productId}`,
        formData,
      )
      .subscribe({
        next: (result) => {
          this.verificationSteps[2].status = 'done';
          this.certResult = result;
          this.certStatus = result.status;
          this.certLoading = false;
        },
        error: () => {
          this.verificationSteps[2].status = 'error';
          this.certLoading = false;
          this.certResult = {
            status: 'ERROR',
            reason: 'Verification failed. Please try again.',
          };
        },
      });
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
