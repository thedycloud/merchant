import { Component, OnInit, OnDestroy, ViewContainerRef, OnChanges } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute, Params } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToasterContainerComponent, ToasterService } from 'angular2-toaster';
import { Angular2Csv } from 'angular2-csv/Angular2-csv';
import { Overlay } from 'angular2-modal';
import { Modal } from 'angular2-modal/plugins/bootstrap';


// New Component Import jsPDF
import jsPDF from 'jspdf';

declare var require: (any);
declare var $: any;

@Component({
    selector: 'order-detail',
    template: require('./detail.view.html'),
    styles: [`
        li {cursor:pointer}
        li.current a {
          background: #188FFC;
    color: #ddd;
        }
      `]
})
export class OrderDetailComponent implements OnInit, OnDestroy {
    
    private oriPageAll: any[]; 
    private oriPageNew: any[];
    private oriPagePacked: any[];
    private oriPagePaid: any[];
    private oriPageDelivered: any[];

    private currentPageAll: number = 0;
    private currentPageNew: number = 0;
    private currentPagePacked: number = 0;
    private currentPagePaid: number = 0;
    private currentPageDelivered: number = 0;

    private offsetAll: number = 0;
    private offsetNew: number = 0;
    private offsetPacked: number = 0;
    private offsetPaid: number = 0;
    private offsetDelivered: number = 0;

    private limitAll: number = 5;
    private limitNew: number = 5;
    private limitPacked: number = 5;
    private limitPaid: number = 5;
    private limitDelivered: number = 5;

    private totalAll: number;
    private totalNew: number;
    private totalPacked: number;
    private totalPaid: number;
    private totalDelivered: number;

    private dotPageAll: boolean = false;
    private dotPageNew: boolean = false;
    private dotPagePacked: boolean = false;
    private dotPagePaid: boolean = false;
    private dotPageDelivered: boolean = false;

    private configAll: Object = {id: 'all', itemsPerPage: 5, currentPage: 1};
    private configNew: Object = {id: 'new', itemsPerPage: 5, currentPage: 1};
    private configPacked: Object = {id: 'packed', itemsPerPage: 5, currentPage: 1};
    private configPaid: Object = {id: 'paid', itemsPerPage: 5, currentPage: 1};
    private configDelivered: Object = {id: 'delivered', itemsPerPage: 5, currentPage: 1};

    private toasterService: ToasterService;
    private content: any[];
    searchForm: FormGroup;
    quotationDataForm: FormGroup;
    tab: any;
    tab_all: any;
    tab_new: any;
    tab_paid: any;
    tab_packed: any;
    tab_delivered: any;
    list: any[];
    list_all: any[];
    list_detail: any[];
    list_new: any[];
    list_paid: any[];
    list_packed: any[];
    list_delivered: any[];
    num_all: any = 0;
    num_new: any = 0;
    num_paid: any = 0;
    num_packed: any = 0;
    num_delivered: any = 0;
    private quotation: any = {};
    statusAddQuotation: boolean = false;
    sub: any;
    id: any;
    inquiryNumber: any;
    member_name: any;
    shippingFee: any;
    quotationSubtotal: any;
    total: any;
    shippingMethod: any;
    shippingAddress:any;
    subscription: Subscription;
    token: string = '';
    user: Object = {
        merchant_access_token: '',
        merchant_email: undefined,
        merchant_expired_date: '',
        merchant_first_name: '',
        merchant_full_name: '',
        merchant_last_name: '',
        merchant_provider: ''
    };
    listType: string = 'all';
    searchText: string = '';
    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService,
        private activatedRoute: ActivatedRoute,
        toasterService: ToasterService,
        overlay: Overlay, 
        vcRef: ViewContainerRef, 
        public modal: Modal
        ) {
            this.subscription = this.au.auth().subscribe(message => {
                if (message) {
                    if (!message.error) {
                        this.user = message;
                        this.token = message.merchant_access_token;
                    }

                }
                else {
                    this.user = {
                        merchant_access_token: '',
                        merchant_email: undefined,
                        merchant_expired_date: '',
                        merchant_first_name: '',
                        merchant_full_name: '',
                        merchant_last_name: '',
                        merchant_provider: ''
                    };
                    this.router.navigateByUrl('login');
                }

            });
            this.toasterService = toasterService;
            overlay.defaultViewContainer = vcRef;
        }

    public ngOnInit() {
        this.au.checkCredential();

        this.sub = this.route.params.subscribe(params => {
            this.id = params['id'];
            // console.log('edit_id',this.id);
        });

        this.searchForm = new FormGroup({
          query: new FormControl('')
        });

        this.quotationDataForm = new FormGroup({
            
            shippingFee: new FormControl('',[Validators.required]),
            quotationSubtotal: new FormControl(''),
            shippingMethod: new FormControl('',[Validators.required]),
            shippingAddress: new FormControl(''),
            totalQuotation: new FormControl('',[Validators.required]),
        });
        
        
        // this.onChanges();
        

        this.route.queryParams.subscribe(params => {
            this.tab = params['t'];

            this.tab_all = this.tab === '' || this.tab === undefined ? 'active in' : '';
            this.tab_new = this.tab === 'new' ? 'active in' : '';
            this.tab_paid = this.tab === 'paid' ? 'active in' : '';
            this.tab_packed = this.tab === 'packed' ? 'active in' : '';
            this.tab_delivered = this.tab === 'delivered' ? 'active in' : '';
        });

        this.searchListData();
    }

    searchListData() {
        let search: string = this.searchText;
        
        this.get_list_data('all', this.limitAll, this.offsetAll, search);
    }

    popToast(type: string, title: string, content: string) {
        this.toasterService.pop(type, title, content);
    }

    resetAllList() {
        this.list_all = [];
        this.list_detail = [];
        this.list_new = [];
        this.list_paid = [];
        this.list_packed = [];
        this.list_delivered = [];
    }

    searchList(a) {
        this.resetAllList();
        this.searchText = a._value.query;
        this.searchListData();
    }

    refreshList() {
        this.resetAllList();
        this.searchListData();
    }

    get_list_data(type, limit, offset, search) {
        this.http.get(apiDescriptor.url + 'supplier/transactions/detail/' +this.id).subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body']);
                console.log("data detail", d.data);
                this.list_detail = d.data[0].detailorder;
                console.log("listdetailall", this.list_detail);

                this.inquiryNumber = d.data[0].inquiryNumber;
                this.member_name = d.data[0].member.full_name;
                this.quotation.shippingFee = d.data[0].shippingFee;
                this.quotation.quotationSubtotal = d.data[0].quotationSubtotal;
                this.quotation.shippingMethod = d.data[0].shippingMethod;
                this.quotation.shippingAddress = d.data[0].shippingAddress;
                this.quotation.totalQuotation = d.data[0].total;
                

                console.log("data shipping", this.quotation.shippingMethod)
                this.num_all = d.meta.total;
                this.totalAll = d.meta.total;
            }
        });
    }

    updateTotal(){
        // this.quotationDataForm.get('shippingFee').valueChanges.subscribe(val => {
        //     this.quotationDataForm.patchValue({
        //         totalQuotation: this.quotationDataForm.value.shippingFee + this.quotationDataForm.value.quotationSubtotal
        //       });
        //   });
        this.onChanges();
    }

    setListType(type) {
        this.listType = type;
    }

    changePage(e, type){
        this.http.get(apiDescriptor.url + 'supplier/transactions/lists?type=' + type + '&limit=' + this.configAll['itemsPerPage'] + '&offset=' + (e-1)).subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body']);
                console.log(d.data);
                if (type === 'all') {
                    this.list_all = d.data;
                    this.num_all = d.meta.total;
                    this.totalAll = d.meta.total;
                    this.configAll['totalItems'] = this.totalAll;
                    this.configAll['currentPage'] = e;
                }
                else if (type === 'new') { 
                    this.list_new = d.data;
                    this.num_new = d.meta.total;
                    this.totalNew = d.meta.total;
                    this.configNew['totalItems'] = this.totalNew;
                    this.configNew['currentPage'] = e;
                }
                else if (type === 'paid') { 
                    this.list_paid = d.data; 
                    this.num_paid = d.meta.total;
                    this.totalPaid = d.meta.total;
                    this.configPaid['totalItems'] = this.totalPaid;
                    this.configPaid['currentPage'] = e;
                }
                else if (type === 'packed') { 
                    this.list_packed = d.data; 
                    this.num_packed = d.meta.total;
                    this.totalPacked = d.meta.total;
                    this.configPacked['totalItems'] = this.totalPacked;
                    this.configPacked['currentPage'] = e;
                }
                else if (type === 'delivered') { 
                    this.list_delivered = d.data; 
                    this.num_delivered = d.meta.total;  
                    this.totalPacked = d.meta.total;
                    this.configDelivered['totalItems'] = this.totalDelivered;
                    this.configDelivered['currentPage'] = e;
                }
            }
        });
    }

    updateStatus(sts, id) {
        // console.log(id);
        // console.log(e.target.checked);
        if (sts === 2) {
                this.modal.prompt()
                    .title('Enter Shipping Number')
                    .size('lg')
                    .showClose(true)
                    // .showInput(true)
                    // .message('This is a native prompt!')
                    // .placeholder('test')
                    .body('<div class="row">' +
                            '<div class="col-md-3">Shipping Number/Tracking ID</div>' +
                            '<div class="col-md-9"></div>' +
                        '</div>'
                    )
                .open()
                .catch((err: any) => console.log('ERROR: ' + err))
                .then((dialog: any) => { return dialog.result; })
                .then((result: any) => { this.addNoResi(result, id); })
                .catch((err: any) => { console.log('ERROR2: ' + err); });


                // .catch(err => alert("ERROR")) // catch error not related to the result (modal open...)
                // .then((dialog : any) => dialog.result) // dialog has more properties,lets just return the promise for a result. 
                // .then(result => {this.addNoResi(result,id)} ) // if were here ok was clicked.
                // .catch(err => alert("CANCELED"));
        }else{
            var param = {
                status: sts
                };
            this.http.patch(apiDescriptor.url + 'supplier/transactions/update/' + id, param).subscribe(result => {
                if (result.status === 200) {
                    this.refreshList();
                    // var d = JSON.parse(result['_body']);
                }
            });
        }

    }

    addNoResi(no, id) {
            var param = {
                status: 2,
                tracking_number: no
                };
            this.http.patch(apiDescriptor.url + 'supplier/transactions/update/' + id, param).subscribe(result => {
                if (result.status === 200) {
                    this.refreshList();
                    // var d = JSON.parse(result['_body']);
                }
            });
    }

    // plugin jsPDF for convert HTML to PDF Invoices
    downloadPdf(a) {
        this.http.get(apiDescriptor.url + 'supplier/transactions/detail/' + a).subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body']);
                d = d.data;
                // console.log(d);
                
                var doc = new jsPDF();
                
                // create title INVOICE
                doc.setFontSize(25);
                doc.setTextColor(250, 88, 89);
                doc.setFontType('bold');
                doc.text('INVOICE', 145, 25);

                // create line width
                doc.setDrawColor(0, 0, 0);
                doc.setLineWidth(0.8);
                doc.line(22, 35, 181, 35);

                // set name buyer
                doc.setFontSize(12)
                doc.setTextColor(0, 0, 0);
                doc.setFontType('normal')
                doc.text('Name: ', 22, 43);
                doc.setFontType('bold');
                doc.setFontSize(13);
                doc.text(d.buyer_name, 22, 50);

                // set phone number buyer
                doc.setFontSize(11);
                doc.setFontType('normal');
                doc.text('Phone:', 22, 59);
                doc.text('+62' + (d.shipping_address.phone), 22, 65);

                // set ship to
                doc.setFontSize(12);
                doc.setFontType('normal');
                doc.text('Ship To:', 166, 43);
                doc.setFontSize(13);
                doc.setFontType('bold');
                doc.text((d.shipping_address.name), 181, 50, 'right');
                
                // address looping
                doc.setFontSize(11);
                doc.setFontType('normal');
                for (var a = 0; a < d.items.length; a++) {
                    var item = d.items[a];
                    var this_address = (d.shipping_address.address + '\n' + d.shipping_address.city + ', ' + d.shipping_address.districts + ', ' + d.shipping_address.postal_code);
                    var lines = doc.splitTextToSize(this_address, 85, 10 + '\n');
                    doc.text(180, 56 + 10*a, lines, 'right');
                } 
                
                // create line to seperate
                doc.setDrawColor(0, 0, 0);
                doc.setLineWidth(0.4);
                doc.line(22, 81, 181, 81);

                // set invoice number  |  set order number  |   Order Date   | Ship Date
                doc.setFontType('bold');
                doc.setFontSize(11);
                doc.text('Invoice Number', 22, 89);
                doc.setFontType('normal');
                doc.setFontSize(12);
                doc.text((d.order_number), 22, 94);
                // set order date
                doc.setFontType('bold');
                doc.setFontSize(11);
                doc.text('Order Date', 90, 89);
                doc.setFontType('normal');
                doc.text((d.sdate), 90, 94);
                // set ship date
                doc.setFontType('bold');
                doc.setFontSize(11);
                doc.text('Ship Date', 181, 89, 'right');
                doc.setFontType('normal');
                doc.text((d.sdate), 181, 94, 'right');

                // create line to seperate
                doc.setDrawColor(0, 0, 0);
                doc.setLineWidth(0.4);
                doc.line(22, 97, 181, 97);

                // totaling ammount discount to final amount
                var tot_disc = 0;
                for (var x = 0; x < d.items.length; x++) {
                    var item = d.items[x];
                    tot_disc += item.discount_amount;
                }

                // set TOTAL PAYMENT
                doc.setFontType('normal');
                doc.text('TOTAL PAYMENT', 180, 107, 'right');
                doc.setFontType('bold');
                doc.setFontSize(23);
                doc.text('Rp' + (d.total_price + d.shipping - tot_disc - d.voucher).toLocaleString('in').replace(/,\s?/g, " "), 181, 116, 'right');

                // set description product
                doc.setFontType('bold');
                doc.setFontSize(10);
                doc.text('Description', 22, 127);
                doc.text('Price', 90, 127);
                doc.text('Disc.', 120, 127);
                doc.text('Qty.', 145, 127);
                doc.text('Total', 181, 127, 'right');

                // line for description
                doc.setDrawColor(250, 88, 89);
                doc.setLineWidth(0.8);
                doc.line(22, 130, 181, 130);

                // product detail name
                doc.setFontSize(10);
                doc.setFontType('normal');

                // get data detail product by looping
                for (var i = 0; i < d.items.length; i++) {
                    var item = d.items[i];
                    doc.text((item.name) + '\n', 22, 135 + 5*i);
                    doc.text('Rp' + (item.price.toLocaleString('in')) + '\n', 90, 135 + 5*i);
                    doc.text('Rp' + ((item.price - item.discount_amount).toLocaleString('in')) + '\n', 181, 135 + 5*i, 'right');
                    doc.text('- Rp' + (item.discount_amount.toLocaleString('in')) + '\n', 120, 135 + 5*i);
                    doc.text(item.quantity + '\n', 145, 135 + 5*i);
                }

                doc.setDrawColor(250, 88, 89);
                doc.setLineWidth(0.8);
                doc.line(22, 135 + 5*i, 181, 135 + 5*i);

                // subtotal = Total
                doc.setFontSize(10);
                doc.setFontType('bold');
                doc.text('Subtotal Product Price', 143, 140 + 5*i, 'right');
                doc.setFontType('normal');
                doc.text('Rp' + (d.total_price.toLocaleString('in')), 181, 140 + 5*i, 'right');

                // set bottom-line subtotal
                doc.setDrawColor(250, 88, 89);
                doc.setLineWidth(0.8);
                doc.line(22, (143 + 5*i), 181, (143 + 5*i));

                // discount
                doc.setFontSize(10);
                doc.setFontType('bold');
                doc.text('Discount', 143, (148 + 5*i), 'right');
                doc.setFontType('normal');
                doc.text('- Rp' + (tot_disc).toLocaleString('in'), 181, (148 + 5*i), 'right');

                // set bottom-line discount
                doc.setDrawColor(250, 88, 89);
                doc.setLineWidth(0.8);
                doc.line(22, (152 + 5*i), 181, (152 + 5*i));

                // voucher
                doc.setFontSize(10);
                doc.setFontType('bold');
                doc.text('Voucher', 143, (157 + 5*i), 'right');
                doc.setFontType('normal');
                doc.text('- Rp' + (d.voucher).toLocaleString('in'), 181, (157 + 5*i), 'right');

                // set bottom-line voucher
                doc.setDrawColor(250, 88, 89);
                doc.setLineWidth(0.8);
                doc.line(22, (161 + 5*i), 181, (161 + 5*i));

                // set Shipping
                doc.setFontSize(10);
                doc.setFontType('bold');
                doc.text('Shipping', 143, (166 + 5*i), 'right');
                doc.setFontType('normal');
                doc.text('Rp' + d.shipping.toLocaleString('in'), 181, (166 + 5*i), 'right');

                // set bottom-line Shipping
                doc.setDrawColor(250, 88, 89);
                doc.setLineWidth(0.8);
                doc.line(22, (170 + 5*i), 181, (170 + 5*i));

                // set Total Due
                doc.setFontSize(10);
                doc.setFontType('bold');
                doc.text('Total Due**', 143, (175 + 5*i), 'right');
                doc.setFontType('normal');
                doc.text('Rp' + (d.total_price + d.shipping - tot_disc - d.voucher).toLocaleString('in'), 181, (175 + 5*i), 'right');

                // set bottom-line Total Due
                doc.setDrawColor(250, 88, 89);
                doc.setLineWidth(0.8);
                doc.line(22, (179 + 5*i), 181, (179 + 5*i));

                // set lineFOOTER-upper
                doc.setDrawColor(250, 88, 89);
                doc.setLineWidth(0.8);
                doc.line(22, 270, 181, 270);

                // set order notes
                doc.setFontType('bold');
                doc.setFontSize(14)
                doc.text("Order Notes:", 22, 190 + 5*i);
                doc.setFontType('normal');
                doc.setFontSize(10);
                var lines = doc.splitTextToSize((d.order_notes), 85, 10 + '\n');
                doc.text(22, 195 + 5*a, lines, 'left');
                
                // FOOTER LAST
                doc.setFontSize(13)
                doc.setFontType('bold');
                doc.setTextColor(250, 88, 89);
                doc.text('THANK YOU', 22, 278, 'left');
                doc.text('WWW.WHIZLIZ.COM', 100, 278, 'center');
                doc.text('+62 818-211863', 181, 278, 'right');

                // set lineFOOTER-bottom
                doc.setDrawColor(250, 88, 89);
                doc.setLineWidth(0.8);
                doc.line(22, 282, 181, 282);

                doc.save('invoice-merchant-#' + a);
                console.log('Downloading Invoice...')
            }
        });
    }

    packingSlip(a) {
        this.http.get(apiDescriptor.url + 'supplier/transactions/detail/' + a).subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body']);
                d = d.data;
                console.log(d);

                var doc = new jsPDF()

                doc.setFontType('bold');
                doc.setFontSize(22);
                doc.setTextColor(250, 88, 89);
                doc.text('PACKING SLIP', 22, 25);

                doc.setFontSize(12);
                doc.setTextColor(0, 0, 0);
                doc.setFontStyle('bold');
                doc.text(d.shipping_address.name, 22, 35);

                // address looping
                doc.setFontSize(12);
                doc.setFontType('normal');
                for (var a = 0; a < d.items.length; a++) {
                    var item = d.items[a];
                    var this_address = (d.shipping_address.address + '\n' 
                    + d.shipping_address.city + ', ' 
                    + d.shipping_address.districts + ', ' 
                    + d.shipping_address.postal_code + '\n' 
                    + '+62' + d.shipping_address.phone + '\n' 
                    + d.courier_name);
                    var lines = doc.splitTextToSize(this_address, 70, 10 + '\n');
                    doc.text(22, 41, lines);
                }

                // menu-right
                doc.setFontStyle('normal');
                doc.text('Order Date :' , 154, 35, 'right');
                doc.text(d.sdate, 181, 35, 'right');
                
                doc.text('Shipping :', 154, 41, 'right');
                doc.text('Rp' + (d.shipping.toLocaleString('in')), 181, 41, 'right');

                // menu-bottom
                doc.setFontStyle('bold');
                doc.setDrawColor(250, 88, 89);
                doc.setLineWidth(12);
                doc.line(22, 120, 181, 120);

                doc.setTextColor(255, 255, 255);
                doc.setFontSize(15);
                doc.text('Product', 24, 122);

                doc.setTextColor(255, 255, 255);
                doc.setFontSize(15);
                doc.text('Quantity', 170, 122, 'right');

                // detail product
                doc.setTextColor(0, 0, 0);
                doc.setFontSize(12);
                doc.setFontType('normal');
                for (var p = 0; p < d.items.length; p++) {
                    var item = d.items[p];
                    doc.text((item.name), 24, 133 + 10*p);
                    doc.text('' + (item.quantity), 160, 133 + 10*p, 'right');
                } for (var p = 0; p < d.items.length; p++) {
                    var item = d.items[p];
                    doc.setFontSize(9);
                    doc.text((d.order_number), 24, 137 + 10*p);
                }

                doc.save('packing-slip#-' + a);
                console.log('Downloading Packing Slip');
            }
        });
    }
    
    onChanges(): void {
        this.quotationDataForm.get('shippingFee').valueChanges.subscribe(val => {
            this.quotationDataForm.patchValue({
                totalQuotation: Number(this.quotationDataForm.value.shippingFee) + Number(this.quotationDataForm.value.quotationSubtotal)
              });
          });
      }

    showDetail(a) {
        this.http.get(apiDescriptor.url + 'supplier/transactions/detail/' + a).subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body']);
                d = d.data;
                console.log(d);

                var item_details = '<table class="table">' +
                        '<thead>' +
                            '<tr>' +
                              '<th>SKU</th>' +
                              '<th>Name</th>' +
                              '<th>Qty</th>' +
                              '<th>Price</th>' +
                              '<th>Size</th>' +
                              '<th>Color</th>' +
                              '<th>Discount</th>' +
                              '<th>Comission</th>' +
                            '</tr>' +
                        '</thead>' +
                        '<tbody>';
                        for (var i = 0; i < d.items.length; i++) {
                            var item = d.items[i];
                            item_details = item_details + '<tr>' +
                                '<td>' + item.sku + '</td>' +
                                '<td>' + item.name + '</td>' +
                                '<td>' + item.quantity + '</td>' +
                                '<td>' + 'Rp.' + ' ' + (item.price * item.quantity).toLocaleString('in') + '</td>' +
                                '<td>' + item.size + '</td>' +
                                '<td>' + item.color + '</td>' +
                                '<td>' +'Rp. ' +item.discount_amount.toLocaleString('in') + '</td>' +
                                '<td>' + 'Rp. ' +(item.fee_price * item.quantity).toLocaleString('in') + '</td>' +
                            '</tr>';
                        }
                        item_details = item_details + '</tbody>' +
                    '</table>';

                this.modal.alert()
                    .title('Order detail - #' + a)
                    .size('lg')
                    .showClose(true)
                    .body('<div class="row">' +
                           '<div class="col-lg-7">' +
                           '<div class="row">' +
                            '<div class="col-md-5">Order ID</div>' +
                            '<div class="col-md-7">' + a + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-5">Order Date</div>' +
                            '<div class="col-md-7">' + d.date + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-5">Status</div>' +
                            '<div class="col-md-7">' + d.status + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-5">Total Amount</div>' +
                            '<div class="col-md-7">' + 'Rp.' + ' ' + d.sub_total.toLocaleString('in') + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-5">Total Amount After Discount</div>' +
                            '<div class="col-md-7">' + 'Rp.' + ' ' + d.sub_total_with_discount.toLocaleString('in') + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-5">Voucher</div>' +
                            '<div class="col-md-7">' + 'Rp.' + ' ' + d.voucher.toLocaleString('in') + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-5">Shipping</div>' +
                            '<div class="col-md-7">' + 'Rp.' + ' ' + d.shipping.toLocaleString('in') + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-5">Dispatch Date</div>' +
                            '<div class="col-md-7">' + (d.sdate !== '' ? d.sdate : '-') + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-5">Buyer</div>' +
                            '<div class="col-md-7">' + d.buyer_name + '<br>' + d.buyer_address + '</div>' +
                        '</div></div>' +
                        '<div class="col-lg-5">' +
                            '<div class="row">' +
                                '<div class="col-md-12"><b>Ship To:</b></div>' +
                            '</div>' +
                            '<div class="row">' +
                                '<div class="col-md-4">Name</div>' +
                                '<div class="col-md-8">' + d.shipping_address.name + '</div>' +
                            '</div>' +
                            '<div class="row">' +
                                '<div class="col-md-4">Address</div>' +
                                '<div class="col-md-8">' + d.shipping_address.address + '</div>' +
                            '</div>' +
                            '<div class="row">' +
                                '<div class="col-md-4">City</div>' +
                                '<div class="col-md-8">' + d.shipping_address.districts + '</div>' +
                            '</div>' +
                            '<div class="row">' +
                                '<div class="col-md-4">Sub District</div>' +
                                '<div class="col-md-8">' + d.shipping_address.city + '</div>' +
                            '</div>' +
                            '<div class="row">' +
                                '<div class="col-md-4">Post Code</div>' +
                                '<div class="col-md-8">' + d.shipping_address.postal_code + '</div>' +
                            '</div>' +
                            '<div class="row">' +
                                '<div class="col-md-4">Phone</div>' +
                                '<div class="col-md-8">' + '+62' + d.shipping_address.phone + '</div>' +
                            '</div>' +
                            '<div class="row">' +
                                '<div class="col-md-4">Courier</div>' +
                                '<div class="col-md-8">' + d.courier_name + ' - ' + d.courier_service_name + '</div>' +
                            '</div>' +
                            '<div class="row">' +
                                '<div class="col-md-4">Order Notes</div>' +
                                '<div class="col-md-8">' + d.order_notes + '</div>' +
                            '</div>' +
                        '</div>' + item_details
                    )
                .open();
            }
        });
    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }
    
    private setPage(p,type){

        this.http.get(apiDescriptor.url + 'supplier/transactions/lists?type=' + type + '&limit=' + p.target.value + '&offset=' + (this.configAll['currentPage']-1)).subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body']);
                console.log(d.data);
                if (type === 'all') {
                    this.list_all = d.data;
                    this.num_all = d.meta.total;
                    this.totalAll = d.meta.total;
                    this.configAll['totalItems'] = this.totalAll;
                    this.configAll['itemsPerPage'] = p.target.value;
                }
                else if (type === 'new') { 
                    this.list_new = d.data;
                    this.num_new = d.meta.total;
                    this.totalNew = d.meta.total;
                    this.configNew['totalItems'] = this.totalNew;
                    this.configAll['itemsPerPage'] = p.target.value;
                }
                else if (type === 'paid') { 
                    this.list_paid = d.data; 
                    this.num_paid = d.meta.total;
                    this.totalPaid = d.meta.total;
                    this.configPaid['totalItems'] = this.totalPaid;
                    this.configAll['itemsPerPage'] = p.target.value;
                }
                else if (type === 'packed') { 
                    this.list_packed = d.data; 
                    this.num_packed = d.meta.total;
                    this.totalPacked = d.meta.total;
                    this.configPacked['totalItems'] = this.totalPacked;
                    this.configAll['itemsPerPage'] = p.target.value;
                }
                else if (type === 'delivered') { 
                    this.list_delivered = d.data; 
                    this.num_delivered = d.meta.total;  
                    this.totalPacked = d.meta.total;
                    this.configDelivered['totalItems'] = this.totalDelivered;
                    this.configAll['itemsPerPage'] = p.target.value;
                }
            }

        // if (type == 'all') {
        //     this.configAll['itemsPerPage'] = p.target.value;
        // } else if (type == 'new') {
        //     this.configNew['itemsPerPage'] = p.target.value;
        // } else if (type == 'paid') {
        //     this.configPaid['itemsPerPage'] = p.target.value;
        // } else if (type == 'packed') {
        //     this.configPacked['itemsPerPage'] = p.target.value;
        // } else if (type == 'delivered') {
        //     this.configDelivered['itemsPerPage'] = p.target.value;
        // }
        });
    }

    private addQuotation(a){
        console.log(a);
        // this.list_detail.forEach(function (item, index) {
        //     console.log("abc", item.id, index);
        //     if(!item.quotationPrice || !item.quotationQty){
        //         this.popToast("warning", "Quotation Data", "Please fill all Quotation Price and Quotation Quantity first");
        //     }
        // });
        
  if (this.quotationDataForm.valid) {
    console.log("VALID");
    
    // this.popToast('error','Add product','An error occured. ');
  
        var param = {
            inquiry_number: this.inquiryNumber,
            shipping_fee: a._value.shippingFee,
            quotation_subtotal: a._value.quotationSubtotal,
            quotation_total: a._value.totalQuotation,
            shipping_method: a._value.shippingMethod
        }
        console.log('param',param);

        this.http.setToken(this.token);
        const statusArray = [];
        var arraycoba = this.list_detail;
        var arrayLength = this.list_detail.length;
        for (var i = 0; i < arrayLength; i++) {
            console.log(arraycoba[i]);
            if(!arraycoba[i].quotationPrice){
                this.statusAddQuotation = false;
                statusArray.push("false");
            }else{
                statusArray.push("true");
            }
        }
        if(statusArray.indexOf("false") !== -1){
            this.popToast("warning", "Quotation Data", "Please fill all Quotation Price and Quotation Quantity first");
        } 
        else{
         this.http.post(apiDescriptor.url+'supplier/create_quotation',param).subscribe(result => {
            
            $('#save-quotation').prop('disabled', true);
            this.router.navigateByUrl('order-list');
            this.popToast('success','Quotation Product','Data has been added');
        },
        error => 
        {
            console.log(error);
            var d = JSON.parse(error['_body']);
            this.popToast('error','Quotation Product','An error occured. ' + d.message);
        });
        }
           
    }
    else {
        console.log("notvalid");
    }
    }

    

}
