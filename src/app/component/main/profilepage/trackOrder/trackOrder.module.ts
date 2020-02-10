import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { routes } from './trackOrder.routes';
import { TrackOrderComponent } from './trackOrder.component';

@NgModule({
  declarations: [
    // Components / Directives/ Pipes
    TrackOrderComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
  ],
})
export class TrackOrderModule {
  public static routes = routes;
}
