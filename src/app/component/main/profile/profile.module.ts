import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { routes } from './profile.routes';
import { ProfileComponent } from './profile.component';
import { HeaderComponent } from '../shared/header';
import { FooterComponent } from '../shared/footer';
import { SharedModule } from '../shared/shared.module';
import { EditProfileComponent } from './edit-profile/edit-profile.component';
import { MyAddressComponent } from './my-address/my-address.component';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { RecentOrderComponent } from './recent-order/recent-order.component';
import { WhizlizPointComponent } from './whizliz-point/whizliz-point.component';
import { UserService } from './user.service';
import { LOCALE_ID } from '@angular/core';

@NgModule({
  declarations: [
    ProfileComponent,
    EditProfileComponent,
    MyAddressComponent,
    ChangePasswordComponent,
    RecentOrderComponent,
    WhizlizPointComponent

  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    SharedModule,
    FormsModule,
    ReactiveFormsModule
  ],
  providers: [
    UserService, 
    {
      provide: LOCALE_ID, 
      useValue: 'id-ID' 
    }
  ]
})
export class ProfileModule {
  public static routes = routes;
}
