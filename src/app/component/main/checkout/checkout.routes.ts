import { BillingShippingComponent } from './billing-shipping/billing-shipping.component';
import { PaymentComponent } from './payment/payment.component';
import { ConfirmationComponent } from './confirmation/confirmation.component';

export const routes = [
    { path: '', children :   [
        { path: 'billing-shipping', component: BillingShippingComponent,  pathMatch: 'full'  },
        { path: 'payment',  component: PaymentComponent, pathMatch: 'full'  },
        { path: 'confirmation', component: ConfirmationComponent,  pathMatch: 'full'  },
    ]  
}
];
