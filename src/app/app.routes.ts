import { Routes } from '@angular/router';
import { DataResolver } from './app.resolver';

// new component
import { RegisterComponent } from './component/register';
import { RegisterMerchantComponent } from './component/registerMerchant';
import { LoginComponent } from './component/login';
import { ForgotPasswordComponent } from './component/forgot-password';
import { HomepageComponent } from './component/main/homepage';
import { ResetPasswordComponent } from './component/reset-password';
import { ActivateComponent } from './component/activate';
import { FlashSaleComponent } from './component/main/flash-sale/flash-sale.component';
import { LizStyleComponent } from './component/main/liz-style';
import { LookbookComponent } from './component/main/lookbook';
import { CategoryComponent } from './component/main/category';
import { ShopByBrandsComponent } from './component/main/shop-by-brands';
import { DetailBrandComponent } from './component/main/shop-by-brands/detail-brand';
import { BagComponent } from './component/main/bag';
import { FaqComponent } from './component/main/faq/faq.component';
import { BrandsComponent } from './component/main/shop-by-brands/brands';

export const ROUTES: Routes = [
    { path: '', component: HomepageComponent, pathMatch: 'full' },
    { path: 'product/:slug', loadChildren: './component/main/product/product.module#ProductModule' },
    { path: 'products/:slug', loadChildren: './component/main/productList/productList.module#ProductListModule' },
    { path: 'static/:slug', loadChildren: './component/main/static/static.module#StaticModule' },
    { path: 'products/:slug/:slug2', loadChildren: './component/main/productList/productList.module#ProductListModule' },
    { path: 'liz-style', component: LizStyleComponent, pathMatch: 'full' },
    { path: 'shop-by-brands/:slug', component: DetailBrandComponent, pathMatch: 'full' },
    { path: 'shop-by-brands', component: ShopByBrandsComponent, pathMatch: 'full' },
    { path: 'brands', component: BrandsComponent, pathMatch: 'full' },
    { path: 'lookbook/:slug', component: LookbookComponent, pathMatch: 'full' },
    { path: 'category', component: CategoryComponent },
    { path: 'category/:slug/:id', loadChildren: './component/main/productList/productList.module#ProductListModule' },

    { path: 'profile', loadChildren: './component/main/profile/profile.module#ProfileModule' },
    { path: 'checkout', loadChildren: './component/main/checkout/checkout.module#CheckoutModule' },
    // { path: 'flash-sale', loadChildren: './component/main/flash-sale/flash-sale.Module#FlashSaleModule' },
    { path: 'shopping-bag', component: BagComponent, pathMatch: 'full' },
    { path: 'faqs', component: FaqComponent, pathMatch: 'full' },
    { path: 'flash-sale/:slug1/:slug2', component: FlashSaleComponent, pathMatch: 'full' },

    // { path: '', component: , pathMatch: 'full' },

    // new route
    { path: 'login', component: LoginComponent, pathMatch: 'full', data: { title: 'Login' } },
    { path: 'register', component: RegisterComponent, pathMatch: 'full', data: { title: 'Register' } },
    { path: 'register-merchant', component: RegisterMerchantComponent, pathMatch: 'full', data: { title: 'Register Merchant' } },
    { path: 'forgot-password', component: ForgotPasswordComponent, pathMatch: 'full', data: { title: 'Forgot Password' } },
    { path: 'reset-password/:id', component: ResetPasswordComponent, pathMatch: 'full' },
    { path: 'activate/:id', component: ActivateComponent, pathMatch: 'full' },

    { path: '**', redirectTo: '/', pathMatch: 'full' }
];
