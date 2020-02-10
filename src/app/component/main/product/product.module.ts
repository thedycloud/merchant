import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { routes } from './product.routes';
import { ProductComponent } from './product.component';
import { HeaderComponent } from '../shared/header';
import { FooterComponent } from '../shared/footer';
import { SharedModule } from '../shared/shared.module';
import { CommonModule } from "@angular/common";
import { ReviewComponent } from './review/review.component';
import { FormsModule } from '@angular/forms';
import { NgxSpinnerModule } from 'ngx-spinner';

@NgModule({
    declarations: [
        ProductComponent,
        ReviewComponent
    ],
    imports: [
        RouterModule.forChild(routes),
        SharedModule,
        CommonModule,
        FormsModule,
        NgxSpinnerModule
    ]
})
export class ProductModule {
    public static routes = routes;
  }