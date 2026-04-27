import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RouterModule } from '@angular/router';

import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { SellerRoutingModule } from './seller-routing.module';
import { SellerLayoutComponent } from './layout/seller-layout.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ProductListComponent } from './components/product-list/product-list.component';
import { ProductFormComponent } from './components/product-form/product-form.component';
import { OrderListComponent } from './components/order-list/order-list.component';
import { ProductImageUploadComponent } from './components/product-image-upload/product-image-upload.component';
import { CouponListComponent } from './components/coupon-list/coupon-list.component';
import { PricePredictionComponent } from './components/price-prediction/price-prediction.component';
import { AppRoutingModule } from '../app-routing.module';
import { BrowserModule } from '@angular/platform-browser';
import { ReclamationsBackOfficeComponent } from './components/reclamations-back-office/reclamations-back-office.component';
import { FundingProjectBackOfficeComponent } from './components/funding-project-back-office/funding-project-back-office.component';
import { WalletBackOfficeComponent } from './components/wallet-back-office/wallet-back-office.component';
import { TransactionsBackOfficeComponent } from './components/transactions-back-office/transactions-back-office.component';
import { ContributionsBackOfficeComponent } from './components/contributions-back-office/contributions-back-office.component';
import { UserFormComponent } from './components/user-form/user-form.component';
import { UserListComponent } from './components/user-list/user-list.component';
import { RessourcesComponent } from './components/ressources/ressources.component';
import { DemandesComponent } from './components/demandes/demandes.component';

@NgModule({
  declarations: [
    SellerLayoutComponent,
    DashboardComponent,
    ProductListComponent,
    ProductFormComponent,
    OrderListComponent,
    ProductImageUploadComponent,
    CouponListComponent,
    PricePredictionComponent,
    ReclamationsBackOfficeComponent,
    FundingProjectBackOfficeComponent,
    WalletBackOfficeComponent,
    TransactionsBackOfficeComponent,
    ContributionsBackOfficeComponent,
    UserFormComponent,
    UserListComponent,
    RessourcesComponent,
    DemandesComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    SellerRoutingModule,
    RouterModule,
  ],
})
export class SellerModule {}
