import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule,ReactiveFormsModule } from '@angular/forms';

import { routes } from './account.routes';
import { AccountComponent } from './account.component';
import { AccountUpdateComponent } from './accountUpdate.component';
import { AccountEmailComponent } from './accountEmail.component';

@NgModule({
  declarations: [
    // Components / Directives/ Pipes
    AccountComponent,AccountUpdateComponent,AccountEmailComponent
  ],
  imports: [
    CommonModule,
    FormsModule,ReactiveFormsModule,
    RouterModule.forChild(routes),
  ],
})
export class AccountModule {
  public static routes = routes;
}
