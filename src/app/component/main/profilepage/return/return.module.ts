import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { routes } from './return.routes';
import { ReturnComponent } from './return.component';
import {ToasterModule, ToasterService} from 'angular2-toaster';

@NgModule({
  declarations: [
    // Components / Directives/ Pipes
    ReturnComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,ToasterModule,
    RouterModule.forChild(routes),
  ],
})
export class ReturnModule {
  public static routes = routes;
}
