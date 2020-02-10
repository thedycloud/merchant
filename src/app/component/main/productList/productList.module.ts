import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import {NgxPaginationModule} from 'ngx-pagination';
import {ToasterModule, ToasterService} from 'angular2-toaster';
import { routes } from './productList.routes';
import { ProductListComponent } from './productList.component';
import { HeaderComponent } from '../shared/header';
import { FooterComponent } from '../shared/footer';
import { SharedModule } from '../shared/shared.module';
import { NgxSpinnerModule } from "ngx-spinner";


@NgModule({
  declarations: [
    ProductListComponent
  ],
  imports: [
    CommonModule,
    FormsModule,ToasterModule,
    RouterModule.forChild(routes),
    NgxPaginationModule,
    SharedModule,
    NgxSpinnerModule
  ],
})
export class ProductListModule {

}
