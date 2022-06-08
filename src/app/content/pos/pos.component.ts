import { Component, OnInit, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router,ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToasterContainerComponent, ToasterService, Toast } from 'angular2-toaster';
import { Modal, BSModalContext } from 'angular2-modal/plugins/bootstrap';
import { overlayConfigFactory } from 'angular2-modal';

declare var require:(any);
declare var $:(any);

@Component({
    selector: 'pos',
    template: require('./pos.view.html'),
    styleUrls: ['./pos.view.css']
})
export class PosComponent implements OnInit, OnDestroy {
    public products: any = [];
    public unpaidLists: any = [];
    public subscription: Subscription;
    public unpaid: any = 0;
    private configNew: Object = {id: 'new', itemsPerPage: 12, currentPage: 1};
    searchForm: FormGroup;
    searchText:string = '';
    loader: boolean = false;
    loaderCart:boolean = false;
    private countCart: number = 0;
    private totalCart: number = 0;
    private amountPayment: number = 0;
    private productCart: any = [];
    private cartId: any = null;
    private toasterService: ToasterService;
    private paymentObj: any = {};
    private paymentMethod: any = "cash";
    @ViewChild('templateRef') public templateRef: TemplateRef<any>;
    @ViewChild('paymentRef') public paymentRef: TemplateRef<any>;
    @ViewChild('paymentSuccessRef') public paymentSuccessRef: TemplateRef<any>;

    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        toasterService: ToasterService,
        public modal: Modal,
        private au: AuthService) {
            this.subscription = this.au.auth().subscribe(message => {

            });
            this.toasterService = toasterService;
        }

    public ngOnInit() {
        this.au.checkCredential();
        this.searchForm = new FormGroup({
            query: new FormControl('')
          });
        this.get_products(0, this.configNew['itemsPerPage']);
        this.get_unpaid();
        this.getCartDetail();
    }

    getCartDetail(){
        if (this.cartId){
            this.http.get(apiDescriptor.url + 'merchants/pos/cart/detail/'+this.cartId).subscribe(result => {
                if (result.status == 200){
                    var d = JSON.parse(result['_body'])
                    this.totalCart = d.data.total;
                    this.countCart = d.data.items.length;
                    this.productCart = d.data.items;
                }
            });
        }
    }

    searchList(a: any){
        this.searchText = a._value.query;
        this.get_products(0, this.configNew['itemsPerPage']);

    }

    private setPage(p){
        this.get_products(this.configNew['currentPage']-1, p.target.value, null, p);
    }

    changePage(e: any){
        this.get_products(e-1, this.configNew['itemsPerPage'], e);
    }

    removeCart(cart: any){
        this.updateQuantityCart(cart.product_detail_id, Number(cart.quantity) - 1);
    }

    addCart(cart: any){
        if (cart.quantity < 99){
            this.updateQuantityCart(cart.product_detail_id, Number(cart.quantity) + 1);
        }
    }

    setAmount(numb: any){
        let amount = this.amountPayment + "" + numb;
        if (amount.toString().length < 15){
            this.amountPayment = Number(amount);
        }
    }

    removeLastAmount(){
        this.amountPayment = Number(this.amountPayment.toString().slice(0, -1));
    }

    updateQuantityCart(prodId, quantity){
        this.loaderCart = true;
        let param = {
            id: this.cartId,
            product_detail_id: prodId,
            quantity:quantity
        }
        this.http.post(apiDescriptor.url + 'merchants/pos/cart/add', param).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.totalCart = d.data.total;
                this.countCart = d.data.items.length;
                this.productCart = d.data.items;
                this.cartId = d.data.id;
            }
            this.loaderCart = false;
        },
        error =>
        {
            var d = JSON.parse(error['_body']);
            this.popToast('error','Error',d.message);
        });
    }

    resetCart(){
        if (this.cartId && this.countCart > 0){
            this.modal.confirm()
                    .title('Do you want create new Order ?')
                    .body('Please save your Order, otherwise it will cancel the order')
                    .okBtn('Yes')
                    .cancelBtn('Cancel')
                    .okBtnClass('btn btn-success')
                    .cancelBtnClass('btn btn-warning')
                    .open()
                    .then( (resultPromise) => {
                        resultPromise.result.then( (result) => {
                            this.callCancelOrder();
                        },
                        () => {

                        });
                    });
        }else if (this.cartId){
            this.callCancelOrder();
        }else{
            this.resetCarts();
        }
    }

    resetCarts(){
        this.totalCart = 0;
        this.countCart = 0;
        this.productCart = [];
        this.cartId = null;
        this.resetAmountPayment();
        this.paymentMethod = 'cash';
    }

    addToCart(product: any){
        let prod = this.productCart.find(x => x.product_detail_id == product.product_details[0].id);
        let quantity = prod ? prod.quantity + 1 : 1;
        this.updateQuantityCart(product.product_details[0].id, quantity);
    }

    showDetail(id){
        this.cartId = id;
        this.getCartDetail();
    }

    save(){
        if (this.cartId && this.countCart > 0){
            this.loaderCart = true;
            this.http.post(apiDescriptor.url + 'merchants/pos/cart/save/'+this.cartId, {}).subscribe(result => {
                if (result.status == 200){
                    var d = JSON.parse(result['_body'])
                    this.resetCarts();
                    this.get_unpaid();
                }
                this.loaderCart = false;
            },
            error =>
            {
                this.loaderCart = false;
                var d = JSON.parse(error['_body']);
                this.popToast('error','Error',d.message);
            });
        }else{
            this.popToast('error','Error', "Can't save empty cart");
        }
    }

    callCancelOrder(){
        this.loaderCart = true;
        this.http.post(apiDescriptor.url + 'merchants/pos/cart/cancel/'+this.cartId, {}).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.resetCarts();
                this.get_unpaid();
            }
            this.loaderCart = false;
        },
        error =>
        {
            this.loaderCart = false;
            var d = JSON.parse(error['_body']);
            this.popToast('error','Error',d.message);
        });
    }

    addVoucher(){
        this.modal.prompt()
                    .title('Add Voucher')
                    .size('sm')
                    .showClose(true)
                    .body('<div class="row">' +
                            '<div class="col-md-12">Voucher</div>'+
                        '</div>'
                    )
                .open()
                .catch((err: any) => console.log('ERROR: ' + err))
                .then((dialog: any) => { return dialog.result; })
                .then((result: any) => { this.popToast('error','Error', "Invalid voucher"); })
                .catch((err: any) => { console.log('ERROR2: ' + err); });

    }

    dialogUnPaid(){
        this.modal.open(this.templateRef, overlayConfigFactory({ isBlocking: true }, BSModalContext))
        this.get_unpaid()
    }

    dialogPayment(){
        this.modal.open(this.paymentRef, overlayConfigFactory({ isBlocking: true, size:'lg', dialogClass:'modal-dialog dialog-custom'}, BSModalContext))
    }

    payment(dialog: any){
        if (this.amountPayment < this.totalCart){
            this.popToast('error','Error', "Jumlah bayar tidak boleh kurang dari total belanja");
        }else{
            this.callPaymentApi(dialog);
        }
    }

    callPaymentApi(dialog: any){
        let param = {
            id: this.cartId,
            payment_method: this.paymentMethod,
            amount:this.amountPayment
        }
        this.http.post(apiDescriptor.url + 'merchants/pos/cart/payment', param).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.paymentObj = d.data;
                dialog.close(true)
                this.modal.open(this.paymentSuccessRef, overlayConfigFactory({ isBlocking: true, size:'lg', dialogClass:'modal-dialog dialog-custom' }, BSModalContext))
                this.resetCarts();
                this.get_unpaid();
            }
        },
        error =>
        {
            var d = JSON.parse(error['_body']);
            this.popToast('error','Error',d.message);
        });
    }

    resetAmountPayment(){
        this.amountPayment = 0;
    }

    onChangePaymentMethod(value: string){
        this.paymentMethod = value;
    }

    cancelOrder(){
        if (this.cartId && this.countCart > 0){
            this.modal.confirm()
                    .title('Cancel Order')
                    .body('Are you sure want to cancel this order?')
                    .okBtn('Yes')
                    .cancelBtn('Cancel')
                    .okBtnClass('btn btn-success')
                    .cancelBtnClass('btn btn-warning')
                    .open()
                    .then( (resultPromise) => {
                        resultPromise.result.then( (result) => {
                            this.callCancelOrder();
                        },
                        () => {

                        });
                    });

        }else{
            this.popToast('error','Error', "Can't cancel empty order");
        }
    }

    popToast(type: string, title: string, content: string) {
        this.toasterService.pop(type, title, content);
    }

    public get_products(offset, limit, e = null, p=null){
        this.loader = true;
        this.products = [];
        this.http.get(apiDescriptor.url + 'merchants/pos/products/lists?query='+this.searchText+'&limit=' + limit + '&offset=' + offset).subscribe(result => {
            this.loader = false;
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.products = d.data;
                this.configNew['totalItems'] = d.meta.total;
                if (e != null){
                    this.configNew['currentPage'] = e;
                }
                if (p != null){
                    this.configNew['itemsPerPage'] = p.target.value;
                }
                console.log('Produk : ', d.data);
            }
        });
    }

    public get_unpaid(){
        // this.http.get(apiDescriptor.url + 'merchants/pos/cart/unpaid').subscribe(result => {
        //     if (result.status == 200){
        //         var d = JSON.parse(result['_body'])
        //         this.unpaid = d.data;
        //     }
        // });

        this.http.get(apiDescriptor.url + 'merchants/pos/cart/list?&offset=0&limit=100&type=unpaid').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.unpaid = d.meta.total;
                this.unpaidLists = d.data;
            }
        });
    }

    printDiv(){  
    //    var divContents = document.getElementById("printdivcontent").innerHTML;  
       var divContents = document.getElementById("pagePrint").innerHTML;  
    //    var printWindow = window.open('http://localhost:3000/pos', '', '');
    //    var pagePrint = '<html>' + ''
    //    <body><table width="100%" border="1"><tr><td width="100%">coba</td></tr></table></body></html>';
    
    window.document.write('<html><head>');
    // window.document.write('<link rel="stylesheet" href="assets/css/all.css" />');
    // window.document.write('<link href="https://maxcdn.bootstrapcdn.com/font-awesome/4.7.0/css/font-awesome.min.css" rel="stylesheet" integrity="sha384-wvfXpqpZZVQGK6TAh5PVlGOfQNHSoD2xbE+QkPxCAFlNEevoEH3Sl0sibVcOQVnN" crossorigin="anonymous" />');
    // window.document.write('<link rel="stylesheet" href="assets/css/wynettes-merchant.css" />');
    window.document.write('<title>WYNETTES GROUP</title>');
    window.document.write('</head><body >');
    // window.document.write('<div class="col-md-6" style="width: 100vw; display: flex; justify-content: center; align-items: center; padding-top: 20px;">');
    // window.document.write('<div class="bg-grey text-center" style="flex: 1; padding: 14px;">');
    window.document.write(divContents);
    // window.document.write('</div>');
    // window.document.write('</div>');
    window.document.write('</body></html>');
       
    //    window.document.close();
        // window.document.write(pagePrint);
        // if (divContents.)


       return false;
    }  

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }


}
