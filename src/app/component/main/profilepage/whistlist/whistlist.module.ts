import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { routes } from './whistlist.routes';
import { WhistlistComponent } from './whistlist.component';
import {ToasterModule, ToasterService} from 'angular2-toaster';
@NgModule({
  declarations: [
    // Components / Directives/ Pipes
    WhistlistComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,ToasterModule,
    RouterModule.forChild(routes),
  ],
})
export class WhistlistModule {
  public static routes = routes;
}
