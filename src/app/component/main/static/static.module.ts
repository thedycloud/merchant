import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { routes } from './static.routes';
import { StaticComponent } from './static.component';
import { HeaderComponent } from '../shared/header';
import { FooterComponent } from '../shared/footer';
import { SharedModule } from '../shared/shared.module';
import { FaqComponent } from '../faq/faq.component';

@NgModule({
  declarations: [
    StaticComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    SharedModule
  ],
})
export class StaticModule {
  public static routes = routes;
}
