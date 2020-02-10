import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { routes } from './address.routes';
import { AddressComponent } from './address.component';
import { AddressEditComponent } from './addressEdit.component';
import {ToasterModule, ToasterService} from 'angular2-toaster';

@NgModule({
  declarations: [
    // Components / Directives/ Pipes
    AddressComponent,AddressEditComponent
  ],
  imports: [
    CommonModule,
    FormsModule,ToasterModule,
    RouterModule.forChild(routes),
  ],
})
export class AddressModule {
  public static routes = routes;
}
