import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { routes } from './checkout.routes';
import { SharedModule } from '../shared/shared.module';
import { BillingShippingComponent } from './billing-shipping/billing-shipping.component';
import { PaymentComponent } from './payment/payment.component';
import { ConfirmationComponent } from './confirmation/confirmation.component';


@NgModule({
  declarations: [
    BillingShippingComponent,
    PaymentComponent,
    ConfirmationComponent

  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    SharedModule,
    FormsModule,
    ReactiveFormsModule
  ],
})
export class CheckoutModule {
  public static routes = routes;
}
