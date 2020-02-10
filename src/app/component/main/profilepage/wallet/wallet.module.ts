import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { routes } from './wallet.routes';
import { WalletComponent } from './wallet.component';
import {ToasterModule, ToasterService} from 'angular2-toaster';
@NgModule({
  declarations: [
    // Components / Directives/ Pipes
    WalletComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,ToasterModule,
    RouterModule.forChild(routes),
  ],
})
export class WalletModule {
  public static routes = routes;
}
