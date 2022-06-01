import { ContentComponent } from './content.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ManageProductComponent } from './product/list.component';
import { AddProductComponent } from './product/add.component';
import { EditProductComponent } from './product/edit.component';
import { DetailProductComponent } from './product/detail.component';
import { OrderListComponent } from './order/list.component';
import { OrderDetailComponent } from './order/detail.component';
import { ShippingDetailComponent } from './order/shipping/update.component';
import { UpdateInquiryComponent } from './order/update.component';
import { WalletListComponent } from './wallet/list.component';
import { PromotionComponent } from './promotion/list.component';
import { ApplyPromotionComponent } from './promotion/apply.component';
import { OrderReturnListComponent } from './orderReturn/list.component';
import { PaymentListComponent } from './payment/list.component';
import { BankListComponent } from './payment/banks/list.component';
import { AddBankComponent } from './payment/banks/add.component';
import { EditBankComponent } from './payment/banks/edit.component';
import { RptOrderComponent } from './reports/rptorder.component';
import { RptTopSalesComponent } from './reports/rpttopsales.component';
import { JoinedPromotionComponent } from './promotion/joinedproduct.component';
import { ProfileComponent } from './profile/list.component';
import { AddDocumentsComponent } from './profile/documents/add.component';
import { TncComponent } from './tnc/tnc.component';
import { TestComponent } from './test/test.component';
import { LoadingPortListComponent } from './order/loadingPort/list.component';
import { ManageProductVarianceComponent, AddProductVarianceComponent, EditProductVarianceComponent } from './product-variance';
import { DetailDistributeProductComponent } from './product-distribute';
import { PosComponent } from './pos/pos.component';

export const routes = [
  { path: '', component: ContentComponent, children: [
    { path: '', component: DashboardComponent},
    { path: 'dashboard', component: DashboardComponent},
    { path: 'manage-product', component: ManageProductComponent},
    { path: 'add-product', component: AddProductComponent},
    { path: 'edit-product/:id', component: EditProductComponent},
    { path: 'detail-product/:id', component: DetailProductComponent},
    { path: 'manage-product-variance/:idm', component: ManageProductVarianceComponent},
    { path: 'add-product-variance/:idm', component: AddProductVarianceComponent},
    { path: 'edit-product-variance/:idm/:id', component: EditProductVarianceComponent},
    { path: 'detail-distribute-product/:id', component: DetailDistributeProductComponent},
    { path: 'order-list', component: OrderListComponent},
    { path: 'detail-order/:id', component: OrderDetailComponent},
    { path: 'update-inquiry/:id', component: UpdateInquiryComponent},
    { path: 'update-shipping/:id/:status/:idmember', component: ShippingDetailComponent},
    { path: 'my-wallet', component: WalletListComponent},
    { path: 'promotion', component: PromotionComponent},
    { path: 'apply-product-promotion/:id', component: ApplyPromotionComponent},
    { path: 'joined-product-promotion/:id', component: JoinedPromotionComponent},
    { path: 'order-return', component: OrderReturnListComponent},
    { path: 'payment-list', component: PaymentListComponent},
    { path: 'bank-list', component: BankListComponent},
    { path: 'add-bank', component: AddBankComponent},
    { path: 'edit-bank/:id', component: EditBankComponent},
    { path: 'loadingport-list', component: LoadingPortListComponent},
    { path: 'order-report', component: RptOrderComponent},
    { path: 'top-sales-report', component: RptTopSalesComponent},
    { path: 'my-profile', component: ProfileComponent},
    { path: 'add-documents', component: AddDocumentsComponent},
    { path: 'term-and-condition', component: TncComponent},
    { path: 'test', component: TestComponent},
    { path: 'pos', component: PosComponent},
  ]},
];
