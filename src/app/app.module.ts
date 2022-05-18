import { BrowserModule } from '@angular/platform-browser';
import { FormsModule,ReactiveFormsModule } from '@angular/forms';
import { HttpModule } from '@angular/http';
import {
  NgModule,
  ApplicationRef
} from '@angular/core';
import {
  removeNgStyles,
  createNewHosts,
  createInputTransfer
} from '@angularclass/hmr';
import {
  RouterModule,
  PreloadAllModules
} from '@angular/router';
import {
  AngularFireModule,
  AuthMethods,
  AuthProviders
} from "angularfire2";
import {ToasterModule, ToasterService} from 'angular2-toaster';
/*
 * Platform and Environment providers/directives/pipes
 */
import { ENV_PROVIDERS } from './environment';
import { ROUTES } from './app.routes';
// App is our top level component
import { AppComponent } from './app.component';
import { APP_RESOLVER_PROVIDERS } from './app.resolver';
import { AppState, InternalStateType } from './app.service';
import { ContentModule } from './content';
import { TRANSLATION_PROVIDERS, TranslateService }   from '../translate';
import { HttpClient } from '../services/http-client';
import { OwlModule } from 'ng2-owl-carousel';
import { CookieService } from 'angular2-cookie/services/cookies.service';
import { AuthService } from "../services/auth";
import { LoginComponent } from './login';
import { RegisterComponent } from './register';
import { ForgotPasswordComponent } from './forgotPassword';
import { ResetPasswordComponent } from './resetPassword';
import { ResetPasswordVerifComponent } from './resetPasswordVerif';
import { VerificationOtpComponent } from './register/verificationotp';
import { OtpForgotPasswordComponent } from './forgotPassword/verificationotp';
import { ChangeForgotPasswordComponent } from './forgotPassword/changeForgotPassword';
import { FaqModule } from './faq';
import { ActivateComponent } from './activate';
import { ModalModule } from 'angular2-modal';
import { BootstrapModalModule } from 'angular2-modal/plugins/bootstrap';
// import { TextMaskModule } from 'angular2-text-mask';

import '../styles/styles.scss';
import '../styles/headings.css';

// Application wide providers
const APP_PROVIDERS = [
  ...APP_RESOLVER_PROVIDERS,
  AppState
];

type StoreType = {
  state: InternalStateType,
  restoreInputValues: () => void,
  disposeOldHosts: () => void
};
export const firebaseConfig = {
  apiKey: 'AIzaSyA67h6ZbobpedyfVxHLXdRMNEn8sRZTfg8',
  authDomain: 'hokeba-a697a.firebaseapp.com',
  databaseURL: 'https://hokeba-a697a.firebaseio.com',
  storageBucket: '',
  messagingSenderId: '1048447477029'
};
export const firebaseAuthConfig = {
  provider: AuthProviders.Password,
  method: AuthMethods.Password
}
/**
 * `AppModule` is the main entry point into Angular2's bootstraping process
 */
@NgModule({
  bootstrap: [ AppComponent ],
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    ForgotPasswordComponent,
    ResetPasswordComponent,
    ActivateComponent,
    VerificationOtpComponent,
    OtpForgotPasswordComponent,
    ChangeForgotPasswordComponent,
    ResetPasswordVerifComponent
  ],
  imports: [ // import Angular's modules
    BrowserModule,
    FormsModule,ReactiveFormsModule,
    HttpModule,ContentModule,
    OwlModule,ToasterModule,
    RouterModule.forRoot(ROUTES, { useHash: false, preloadingStrategy: PreloadAllModules }),
    AngularFireModule.initializeApp(firebaseConfig),
    ModalModule.forRoot(),
    BootstrapModalModule,
    FaqModule
    // TextMaskModule
    // CKEditorModule
  ],
  providers: [ // expose our Services and Providers into Angular's dependency injection
    ENV_PROVIDERS,
    APP_PROVIDERS,
    TRANSLATION_PROVIDERS, TranslateService,
    HttpClient,CookieService,AuthService,
  ]
})
export class AppModule {

  constructor(
    public appRef: ApplicationRef,
    public appState: AppState
  ) {}

  public hmrOnInit(store: StoreType) {
    if (!store || !store.state) {
      return;
    }
    console.log('HMR store', JSON.stringify(store, null, 2));
    // set state
    this.appState._state = store.state;
    // set input values
    if ('restoreInputValues' in store) {
      let restoreInputValues = store.restoreInputValues;
      setTimeout(restoreInputValues);
    }

    this.appRef.tick();
    delete store.state;
    delete store.restoreInputValues;
  }

  public hmrOnDestroy(store: StoreType) {
    const cmpLocation = this.appRef.components.map((cmp) => cmp.location.nativeElement);
    // save state
    const state = this.appState._state;
    store.state = state;
    // recreate root elements
    store.disposeOldHosts = createNewHosts(cmpLocation);
    // save input values
    store.restoreInputValues  = createInputTransfer();
    // remove styles
    removeNgStyles();
  }

  public hmrAfterDestroy(store: StoreType) {
    // display new elements
    store.disposeOldHosts();
    delete store.disposeOldHosts;
  }

}
