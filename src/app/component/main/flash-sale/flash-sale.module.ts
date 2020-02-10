import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import {NgxPaginationModule} from 'ngx-pagination';
import {ToasterModule, ToasterService} from 'angular2-toaster';

import { routes } from './flash-sale.routes';
import { SharedModule } from '../shared/shared.module';
import { FlashSaleComponent } from './flash-sale.component';

@NgModule({
  declarations: [
    FlashSaleComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ToasterModule,
    RouterModule.forChild(routes),
    NgxPaginationModule,
    SharedModule
  ]
})
export class FlashSaleModule {

}
