import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { routes } from './order.routes';
import { OrderComponent } from './order.component';

@NgModule({
  declarations: [
    // Components / Directives/ Pipes
    OrderComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
  ],
})
export class OrderModule {
  public static routes = routes;
}
