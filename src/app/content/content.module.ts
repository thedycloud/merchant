import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { routes } from './content.routes';
import { ContentComponent } from './content.component';
import { LeftContentComponent } from './leftContent/leftContent.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ManageProductComponent } from './product/list.component';
import { AddProductComponent } from './product/add.component';
import { EditProductComponent } from './product/edit.component';
import { DetailProductComponent } from './product/detail.component';
import { OrderListComponent } from './order/list.component';
import { OrderDetailComponent } from './order/detail.component';
import { UpdateInquiryComponent } from './order/update.component';
import { ShippingDetailComponent } from './order/shipping/update.component';
import { WalletListComponent } from './wallet/list.component';
import { PromotionComponent } from './promotion/list.component';
import { CKEditorModule } from 'ng2-ckeditor';
import { ModalModule } from 'angular2-modal';
import { ApplyPromotionComponent } from './promotion/apply.component';
import { JoinedPromotionComponent } from './promotion/joinedproduct.component';
import { OrderReturnListComponent } from './orderReturn/list.component';
import { PaymentListComponent } from './payment/list.component';
import { BankListComponent } from './payment/banks/list.component';
import { AddBankComponent } from './payment/banks/add.component';
import { RptOrderComponent } from './reports/rptorder.component';
import { RptTopSalesComponent } from './reports/rpttopsales.component';
import { ProfileComponent } from './profile/list.component';
import { AddDocumentsComponent } from './profile/documents/add.component';
import { TncComponent } from './tnc/tnc.component';
import { NgxPaginationModule } from 'ngx-pagination';
import { TestComponent } from './test/test.component';
import { ImageCropperModule } from 'ngx-image-cropper';
import { EditBankComponent } from './payment/banks/edit.component';
import { LoadingPortListComponent } from './order/loadingPort/list.component';
import { ManageProductVarianceComponent, AddProductVarianceComponent, EditProductVarianceComponent } from './product-variance';
import { DetailDistributeProductComponent } from './product-distribute';
import { PosComponent } from './pos/pos.component';

@NgModule({
  declarations: [
    ContentComponent,
    LeftContentComponent,
    DashboardComponent,
    ManageProductComponent,
    AddProductComponent,
    EditProductComponent,
    DetailProductComponent,
    ManageProductVarianceComponent,
    AddProductVarianceComponent,
    EditProductVarianceComponent,
    DetailDistributeProductComponent,
    OrderListComponent,
    OrderDetailComponent,
    UpdateInquiryComponent,
    ShippingDetailComponent,
    WalletListComponent,
    PromotionComponent,
    ApplyPromotionComponent,
    JoinedPromotionComponent,
    OrderReturnListComponent,
    PaymentListComponent,
    BankListComponent,
    LoadingPortListComponent,
    AddBankComponent,
    RptOrderComponent,
    RptTopSalesComponent,
    ProfileComponent,
    AddDocumentsComponent,
    TncComponent,
    TestComponent,
    EditBankComponent,
    PosComponent
  ],
  imports: [
    CommonModule,
    FormsModule,ReactiveFormsModule,
    RouterModule.forChild(routes),
    CKEditorModule,
    ModalModule.forRoot(),
    NgxPaginationModule,
    ImageCropperModule
    // TextMaskModule
  ]
})
export class ContentModule {
  public static routes = routes;
}
