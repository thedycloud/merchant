import { Routes } from '@angular/router';
import { HomeComponent } from './home';
import { AboutComponent } from './about';
import { NoContentComponent } from './no-content';
import { TrackOrderComponent } from './trackOrder';
import { LoginComponent } from './login';
import { RegisterComponent } from './register';
import { ActivateComponent } from './activate';
import { ForgotPasswordComponent } from './forgotPassword';
import { ResetPasswordComponent } from './resetPassword';
import { VerificationOtpComponent } from './register/verificationotp';
import { OtpForgotPasswordComponent } from './forgotPassword/verificationotp';
import { ChangeForgotPasswordComponent } from './forgotPassword/changeForgotPassword';
import { ResetPasswordVerifComponent } from './resetPasswordVerif';

import { DataResolver } from './app.resolver';

export const ROUTES: Routes = [
    { path: '', redirectTo: '/', pathMatch: 'full' },
    { path: 'login', component: LoginComponent, pathMatch: 'full' },
    { path: 'register', component: RegisterComponent, pathMatch: 'full' },
    { path: 'forgot_password', component: ForgotPasswordComponent, pathMatch: 'full' },
    { path: 'activate/:id', component: ActivateComponent, pathMatch: 'full' },
    { path: 'reset-password/:key', component: ResetPasswordComponent,  pathMatch: 'full' },
    { path: 'verification-otp', component: VerificationOtpComponent,  pathMatch: 'full' },
    { path: 'forgotpassword-otp', component: OtpForgotPasswordComponent,  pathMatch: 'full' },
    { path: 'resetPassword', component: ChangeForgotPasswordComponent,  pathMatch: 'full' },
    { path: 'reset_password', component: ResetPasswordVerifComponent,  pathMatch: 'full' }
    // { path: 'faq', component: FaqComponent,  pathMatch: 'full' }
/*    { path: 'track-order',component:TrackOrderComponent},
    { path: 'home',component: HomeComponent,outlet:'homes'}
  { path: '',      component: HomeComponent },
  { path: 'home',  component: HomeComponent },
  { path: 'about', component: AboutComponent },
  { path: 'detail', loadChildren: './+detail#DetailModule'},
  { path: 'barrel', loadChildren: './+barrel#BarrelModule'},
  { path: '**',    component: NoContentComponent },*/
];
