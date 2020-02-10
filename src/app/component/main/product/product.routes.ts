import { ProductComponent } from './product.component';
import { ReviewComponent } from './review/review.component';

export const routes = [
    { path: '', component: ProductComponent, data: { title: 'Product' } },
    { path: 'review', component: ReviewComponent, data: { title: 'Product Review' } }
];