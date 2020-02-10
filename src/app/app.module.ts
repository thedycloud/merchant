import { RegisterMerchantComponent } from './component/registerMerchant/registerMerchant.component';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpModule, JsonpModule } from '@angular/http';
import { NgModule, ApplicationRef } from '@angular/core';
import { removeNgStyles, createNewHosts, createInputTransfer } from '@angularclass/hmr';
import { RouterModule, Router, PreloadAllModules } from '@angular/router';
import { AngularFireModule, AuthMethods, AuthProviders } from 'angularfire2';
import { ToasterModule, ToasterService } from 'angular2-toaster';
import { NgxPaginationModule } from 'ngx-pagination';
import { Ng2DeviceDetectorModule } from 'ng2-device-detector';
import { LOCALE_ID } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';


/*
 * Platform and Environment providers/directives/pipes
 */
import { ENV_PROVIDERS } from './environment';
import { ROUTES } from './app.routes';
// App is our top level component
import { AppComponent } from './app.component';
import { APP_RESOLVER_PROVIDERS } from './app.resolver';
import { AppState, InternalStateType } from './app.service';
import { HttpClient } from '../services/http-client';
import { OwlModule } from 'ng2-owl-carousel';
import { CookieService } from 'angular2-cookie/services/cookies.service';
import { AuthService } from '../services/auth';
import { CartService } from '../services/cart-service';
import { FacebookModule } from 'ngx-facebook';

// new component
import { RegisterComponent } from './component/register';
import { LoginComponent } from './component/login';
import { ForgotPasswordComponent } from './component/forgot-password';
import { ResetPasswordComponent } from './component/reset-password';
import { LizStyleComponent } from './component/main/liz-style';
import { LookbookComponent } from './component/main/lookbook';
import { BagComponent } from './component/main/bag';

// new module
import { ToastModule } from 'ng2-toastr';
import { HomepageComponent } from './component/main/homepage';
import { BannerComponent } from './component/main/shared/banner';
import { BrandComponent } from './component/main/shared/brand';
import { HeaderComponent } from './component/main/shared/header';
import { FooterComponent } from './component/main/shared/footer';
import { PromoComponent } from './component/main/shared/promo/promo.component';
import { ActivateComponent } from './component/activate';
import { MediaComponent } from './component/main/shared/media';
import { SharedModule } from './component/main/shared/shared.module';
import { CommonModule } from '@angular/common';
import { FlashSaleComponent } from './component/main/flash-sale/flash-sale.component';
import { CategoryComponent } from './component/main/category';
import { ShopByBrandsComponent } from './component/main/shop-by-brands';
import { PreviousRouteService } from '../services/getPreviousUrl';
import { DetailBrandComponent } from './component/main/shop-by-brands/detail-brand';
import { FaqComponent } from './component/main/faq/faq.component';
import { NgxSpinnerModule } from 'ngx-spinner';
import { BrandsComponent } from './component/main/shop-by-brands/brands';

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
    apiKey: "AIzaSyDLNke5bW78xWKskpvaVSi6wDjrJk6U5e4",
    authDomain: "whizliz-f3f34.firebaseapp.com",
    databaseURL: "https://whizliz-f3f34.firebaseio.com",
    projectId: "whizliz-f3f34",
    storageBucket: "whizliz-f3f34.appspot.com",
    messagingSenderId: "902281614801"
  };
export const firebaseAuthConfig = {
  provider: AuthProviders.Password,
  method: AuthMethods.Password
};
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
    HomepageComponent,
    LizStyleComponent,
    LookbookComponent,
    FlashSaleComponent,
    CategoryComponent,
    ShopByBrandsComponent,
    DetailBrandComponent,
    BrandsComponent,
    BagComponent,
    FaqComponent,
    RegisterMerchantComponent
  ],
  imports: [ // import Angular's modules
    CommonModule,
    RouterModule.forRoot(ROUTES, { useHash: false, preloadingStrategy: PreloadAllModules }),
    FacebookModule.forRoot(),
    BrowserModule,
    FormsModule,
    ReactiveFormsModule,
    HttpModule,
    JsonpModule,
    OwlModule,
    ToasterModule,
    NgxPaginationModule,
    Ng2DeviceDetectorModule.forRoot(),
    AngularFireModule.initializeApp(firebaseConfig),
    ToastModule.forRoot(),
    SharedModule,
    FormsModule,
    NgxSpinnerModule

    
  ],
  providers: [ // expose our Services and Providers into Angular's dependency injection
    ENV_PROVIDERS,
    APP_PROVIDERS,
    HttpClient,
    CookieService,
    AuthService,
    CartService,
    ToasterService,
    PreviousRouteService,
    {provide: LOCALE_ID, useValue: 'id-ID' }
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
