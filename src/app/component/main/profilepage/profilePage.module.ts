import { CommonModule } from '@angular/common';
import { FormsModule,ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import {ToasterModule, ToasterService} from 'angular2-toaster';
import { routes } from './profilePage.routes';
import { ProfilePageComponent } from './profilePage.component';
import { TrackOrderComponent } from './trackOrder/trackOrder.component';
import { OrderComponent } from './order/order.component';
import { AccountComponent } from './account/account.component';
import { AccountUpdateComponent } from './account/accountUpdate.component';
import { AccountEmailComponent } from './account/accountEmail.component';
import { AccountPasswordComponent } from './account/accountPassword.component';
import { AddressComponent } from './address/address.component';
import { AddressEditComponent } from './address/addressEdit.component';
import { ReturnComponent } from './return/return.component';
import { WhistlistComponent } from './whistlist/whistlist.component';
import { WalletComponent } from './wallet/wallet.component';

@NgModule({
  declarations: [
    // Components / Directives/ Pipes
    ProfilePageComponent,TrackOrderComponent, OrderComponent,
    AccountComponent,AccountUpdateComponent,
    AccountEmailComponent,AccountPasswordComponent,
    AddressComponent,AddressEditComponent,ReturnComponent,
    WhistlistComponent,WalletComponent
  ],
  imports: [
    CommonModule,
    FormsModule,ReactiveFormsModule,ToasterModule,
    RouterModule.forChild(routes),
  ],
})
export class ProfilePageModule {
  public static routes = routes;
}
