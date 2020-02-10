import { FaqComponent } from './faq.component';
import { FaqDetailComponent } from './faqDetail.component';

export const routes = [
  { path: 'faq', component: FaqComponent,  pathMatch: 'full' },
  { path: 'faq/:slug', component: FaqDetailComponent,  pathMatch: 'full' },
];
