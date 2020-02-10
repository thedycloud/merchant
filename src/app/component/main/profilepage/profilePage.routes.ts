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

/*export const routes = [
  { path: '', component: ProfilePageComponent,  pathMatch: 'full', children: [
        { path: 'track-order', component: TrackOrderComponent, outlet: 'profile' }
      ]
  },
];*/

export const routes = [
  // { path: 'profile', component: ProfilePageComponent,children: [
  //   //{ path: 'profile', component: ProfilePageComponent },
  //   //{ path: 'track-order', loadChildren: './trackOrder#TrackOrderModule'}
  //   { path: 'track-order', component: TrackOrderComponent, data: { title: 'Track Order' }},
  //   { path: 'my-order', component: OrderComponent, data: { title: 'My Order' }},
  //   { path: 'voucher', component: WalletComponent, data: { title: 'Voucher' }},
  //   { path: 'return-item', component: ReturnComponent, data: { title: 'Return Item' }},
  //   { path: 'my-whistlist', component: WhistlistComponent, data: { title: 'My Whistlist' }},
  //   { path: 'my-account', component: AccountComponent, data: { title: 'My Account' }},
  //   { path: 'my-account/update', component: AccountUpdateComponent, data: { title: 'My Account' }},
  //   { path: 'my-account/email', component: AccountEmailComponent, data: { title: 'My Account' }},
  //   { path: 'my-account/password', component: AccountPasswordComponent, data: { title: 'My Account' }},
  //   { path: 'address-book', component: AddressComponent, data: { title: 'Address Book' }},
  //   { path: 'address-book/:id', component: AddressEditComponent, data: { title: 'Address Book' }}

  //   //{ path: 'track-order', component: TrackOrderComponent, outlet: 'profile'}
  // ]},
];
