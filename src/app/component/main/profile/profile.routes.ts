import { ProfileComponent } from './profile.component';
import { EditProfileComponent } from './edit-profile/edit-profile.component';
import { MyAddressComponent } from './my-address/my-address.component';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { RecentOrderComponent } from './recent-order/recent-order.component';
import { WhizlizPointComponent } from './whizliz-point/whizliz-point.component';

export const routes = [
    { path: '', component : ProfileComponent,  children :   [
        { path: '', redirectTo: 'edit-profile', pathMatch: 'full'},
        { path: 'edit-profile', component: EditProfileComponent, pathMatch: 'full'  },
        { path: 'my-address', component: MyAddressComponent, pathMatch: 'full'  },
        { path: 'change-password', component: ChangePasswordComponent, pathMatch: 'full'  },
        { path: 'recent-order', component: RecentOrderComponent, pathMatch: 'full'  },
        { path: 'whizliz-point', component: WhizlizPointComponent, pathMatch: 'full'  },

    ]  }
];
