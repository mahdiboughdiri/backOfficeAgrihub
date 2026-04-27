import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SellerLayoutComponent } from './layout/seller-layout.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ProductListComponent } from './components/product-list/product-list.component';
import { ProductFormComponent } from './components/product-form/product-form.component';
import { OrderListComponent } from './components/order-list/order-list.component';
import { CouponListComponent } from './components/coupon-list/coupon-list.component';
import { PricePredictionComponent } from './components/price-prediction/price-prediction.component';
import { ReclamationsBackOfficeComponent } from './components/reclamations-back-office/reclamations-back-office.component';
import { FundingProjectBackOfficeComponent } from './components/funding-project-back-office/funding-project-back-office.component';
import { WalletBackOfficeComponent } from './components/wallet-back-office/wallet-back-office.component';
import { TransactionsBackOfficeComponent } from './components/transactions-back-office/transactions-back-office.component';
import { ContributionsBackOfficeComponent } from './components/contributions-back-office/contributions-back-office.component';
import { UserListComponent } from './components/user-list/user-list.component';
import { UserFormComponent } from './components/user-form/user-form.component';
import {RessourcesComponent} from './components/ressources/ressources.component';
import {DemandesComponent} from './components/demandes/demandes.component';
import {EventComponent} from '../event/event.component';
import {ListEventComponent} from '../event/pages/list-event/list-event.component';
const routes: Routes = [
  {
    path: '',
    component: SellerLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'products', component: ProductListComponent },
      { path: 'products/add', component: ProductFormComponent },
      { path: 'products/edit/:id', component: ProductFormComponent },
      { path: 'orders', component: OrderListComponent },
      { path: 'coupons', component: CouponListComponent },
      { path: 'price-prediction', component: PricePredictionComponent },
      { path: 'reclamations', component: ReclamationsBackOfficeComponent },
      {
        path: 'funding-projects',
        component: FundingProjectBackOfficeComponent,
      },
      { path: 'wallets', component: WalletBackOfficeComponent },
      { path: 'transactions', component: TransactionsBackOfficeComponent },
      { path: 'contributions', component: ContributionsBackOfficeComponent },
      { path: 'users', component: UserListComponent },
      { path: 'users/add', component: UserFormComponent },
      { path: 'users/edit/:id', component: UserFormComponent },
      { path: 'ressources', component: RessourcesComponent },
      { path: 'demandes', component: DemandesComponent },
      { path: 'events', component: ListEventComponent },

    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SellerRoutingModule {}
