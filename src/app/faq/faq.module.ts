import { CommonModule } from '@angular/common';
import { FormsModule,ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { routes } from './faq.routes';
import { FaqComponent } from './faq.component';
import { FaqDetailComponent } from './faqDetail.component';

@NgModule({
  declarations: [
    // Components / Directives/ Pipes
    FaqComponent,FaqDetailComponent
  ],
  imports: [
    CommonModule,
    FormsModule,ReactiveFormsModule,
    RouterModule.forChild(routes),
  ],
})
export class FaqModule {
  public static routes = routes;
}
