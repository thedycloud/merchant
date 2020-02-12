import { Component, OnInit, OnDestroy, ViewContainerRef } from '@angular/core';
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

declare var require: (any);
declare var $: any;

@Component({
    selector: 'order-list',
    template: require('./list.view.html'),
    styles: [`
        li {cursor:pointer}
        li.current a {
          background: #188FFC;
    color: #ddd;
        }
      `]
})
export class OrderListComponent implements OnInit, OnDestroy {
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
    tab: any;
    tab_all: any;
    tab_new: any;
    tab_paid: any;
    tab_packed: any;
    tab_delivered: any;
    list: any[];
    list_all: any[];
    list_new: any[];
    list_paid: any[];
    list_packed: any[];
    list_delivered: any[];
    num_all: any = 0;
    num_new: any = 0;
    num_paid: any = 0;
    num_packed: any = 0;
    num_delivered: any = 0;
    sub: any;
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

        this.searchForm = new FormGroup({
          query: new FormControl('')
        });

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
        this.get_list_data('new', this.limitNew, this.offsetNew, search);
        this.get_list_data('paid', this.limitPaid, this.offsetPaid, search);
        this.get_list_data('packed', this.limitPacked, this.offsetDelivered, search);
        this.get_list_data('delivered', this.limitDelivered, this.offsetDelivered, search);
    }

    popToast(type: string, title: string, content: string) {
        this.toasterService.pop(type, title, content);
    }

    resetAllList() {
        this.list_all = [];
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
        this.http.get(apiDescriptor.url + 'merchants/order/lists?type=' + type + '&limit=' + limit + '&offset=' + offset + '&query=' + search).subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body']);
                console.log(d.data);
                if (type === 'all') {
                    this.list_all = d.data;
                    this.num_all = d.meta.total;
                    this.totalAll = d.meta.total;
                    this.configAll['totalItems'] = this.totalAll;
                }
                else if (type === 'new') { 
                    this.list_new = d.data;
                    this.num_new = d.meta.total;
                    this.totalNew = d.meta.total;
                    this.configNew['totalItems'] = this.totalNew;
                }
                else if (type === 'paid') { 
                    this.list_paid = d.data; 
                    this.num_paid = d.meta.total;
                    this.totalPaid = d.meta.total;
                    this.configPaid['totalItems'] = this.totalPaid;
                }
                else if (type === 'packed') { 
                    this.list_packed = d.data; 
                    this.num_packed = d.meta.total;
                    this.totalPacked = d.meta.total;
                    this.configPacked['totalItems'] = this.totalPacked;
                }
                else if (type === 'delivered') { 
                    this.list_delivered = d.data; 
                    this.num_delivered = d.meta.total;  
                    this.totalPacked = d.meta.total;
                    this.configDelivered['totalItems'] = this.totalDelivered;
                }
            }
        });
    }

    setListType(type) {
        this.listType = type;
    }

    changePage(e, type){
        this.http.get(apiDescriptor.url + 'merchants/order/lists?type=' + type + '&limit=' + this.configAll['itemsPerPage'] + '&offset=' + (e-1)).subscribe(result => {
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
            this.http.patch(apiDescriptor.url + 'merchants/order/update/' + id, param).subscribe(result => {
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
            this.http.patch(apiDescriptor.url + 'merchants/order/update/' + id, param).subscribe(result => {
                if (result.status === 200) {
                    this.refreshList();
                    // var d = JSON.parse(result['_body']);
                }
            });
    }

    showDetail(a) {
        this.http.get(apiDescriptor.url + 'merchants/order/detail/' + a).subscribe(result => {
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
                           '<div class="col-lg-6">' +
                           '<div class="row">' +
                            '<div class="col-md-3">Order ID</div>' +
                            '<div class="col-md-9">' + a + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-3">Order Date</div>' +
                            '<div class="col-md-9">' + d.date + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-3">Status</div>' +
                            '<div class="col-md-9">' + d.status + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-3">Total Amount</div>' +
                            '<div class="col-md-9">' + 'Rp.' + ' ' + d.total_price.toLocaleString('in') + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-3">Voucher</div>' +
                            '<div class="col-md-9">' + 'Rp.' + ' ' + d.voucher.toLocaleString('in') + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-3">Shipping</div>' +
                            '<div class="col-md-9">' + 'Rp.' + ' ' + d.shipping.toLocaleString('in') + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-3">Dispatch Date</div>' +
                            '<div class="col-md-9">' + (d.sdate !== '' ? d.sdate : '-') + '</div>' +
                        '</div>' +
                        '<div class="row">' +
                            '<div class="col-md-3">Buyer</div>' +
                            '<div class="col-md-9">' + d.buyer_name + '<br>' + d.buyer_address + '</div>' +
                        '</div></div>' +
                        '<div class="col-lg-6">' +
                            '<div class="row">' +
                                '<div class="col-md-12"><b>Ship To:</b></div>' +
                            '</div>' +
                            '<div class="row">' +
                                '<div class="col-md-3">Name</div>' +
                                '<div class="col-md-9">' + d.shipping_address.name + '</div>' +
                            '</div>' +
                            '<div class="row">' +
                                '<div class="col-md-3">Address</div>' +
                                '<div class="col-md-9">' + d.shipping_address.address + '</div>' +
                            '</div>' +
                            '<div class="row">' +
                                '<div class="col-md-3">City</div>' +
                                '<div class="col-md-9">' + d.shipping_address.districts + '</div>' +
                            '</div>' +
                            '<div class="row">' +
                                '<div class="col-md-3">Sub District</div>' +
                                '<div class="col-md-9">' + d.shipping_address.city + '</div>' +
                            '</div>' +
                            '<div class="row">' +
                                '<div class="col-md-3">Post Code</div>' +
                                '<div class="col-md-9">' + d.shipping_address.postal_code + '</div>' +
                            '</div>' +
                            '<div class="row">' +
                                '<div class="col-md-3">Phone</div>' +
                                '<div class="col-md-9">' + '+62' + d.shipping_address.phone + '</div>' +
                            '</div>' +
                            '<div class="row">' +
                            '<div class="col-md-3">Courier</div>' +
                            '<div class="col-md-9">' + d.courier_name + ' - ' + d.courier_service_name + '</div>' +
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

        this.http.get(apiDescriptor.url + 'merchants/order/lists?type=' + type + '&limit=' + p.target.value + '&offset=' + (this.configAll['currentPage']-1)).subscribe(result => {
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
}
