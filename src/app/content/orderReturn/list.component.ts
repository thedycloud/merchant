import { Component, OnInit, ViewContainerRef } from '@angular/core';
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
    selector: 'order-return',
    template: require('./list.view.html')
})
export class OrderReturnListComponent implements OnInit {
    public searchForm: FormGroup;
    public list_all: any[];
    public list_pending: any[];
    public list_approved: any[];
    public list_completed: any[];
    public list_rejected: any[];
    public list_onprogress: any[];

    public num_all: any = 0;
    public num_pending: any = 0;
    public num_approved: any = 0;
    public num_completed: any = 0;
    public num_rejected: any = 0;
    public num_onprogress: any = 0;

    public tab_all: any = '';
    public tab_pending: any = '';
    public tab_approved: any = '';
    public tab_completed: any = '';
    public tab_rejected: any = '';
    public tab_onprogress: any = '';

    public sub: any;
    public subscription: Subscription;
    public token: string = '';
    public user: Object = {
        merchant_access_token: '',
        merchant_email: undefined,
        merchant_expired_date: '',
        merchant_first_name: '',
        merchant_full_name: '',
        merchant_last_name: '',
        merchant_provider: ''
    };
    public listType: string = 'all';
    public searchText: string = '';

    public content: any[];
    private toasterService: ToasterService;

    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService,
        toasterService: ToasterService,
        overlay: Overlay, 
        vcRef: ViewContainerRef, 
        public modal: Modal) {
            this.subscription = this.au.auth().subscribe(message => {
                if (message) {
                    if (!message.error) {
                        this.user = message;
                        this.token = message.merchant_access_token;
                    }

                } else {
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

        let limit: number = 500;
        let offset: number = 0;
        let search: string = this.searchText;

        this.get_list_data('all', limit, offset, search);
        this.get_list_data('pending', limit, offset, search);
        this.get_list_data('approved', limit, offset, search);
        this.get_list_data('completed', limit, offset, search);
        this.get_list_data('rejected', limit, offset, search);
        this.get_list_data('onprogress', limit, offset, search);

    }

    public resetAllList() {
        this.list_all = [];
        this.list_pending = [];
        this.list_approved = [];
        this.list_completed = [];
        this.list_rejected = [];
        this.list_onprogress = [];
    }

    public searchList(a) {
        // console.log(a);
        this.resetAllList();

        let limit: number = 500;
        let offset: number = 0;
        let search: string = this.searchText = a._value.query;

        this.get_list_data('all', limit, offset, search);
        this.get_list_data('pending', limit, offset, search);
        this.get_list_data('approved', limit, offset, search);
        this.get_list_data('completed', limit, offset, search);
        this.get_list_data('rejected', limit, offset, search);
        this.get_list_data('onprogress', limit, offset, search);

    }

    public refreshList() {
        this.resetAllList();

        let limit: number = 50;
        let offset: number = 0;
        let search: string = this.searchText;

        this.get_list_data('all', limit, offset, search);
        this.get_list_data('pending', limit, offset, search);
        this.get_list_data('approved', limit, offset, search);
        this.get_list_data('completed', limit, offset, search);
        this.get_list_data('rejected', limit, offset, search);
        this.get_list_data('onprogress', limit, offset, search);
    }

    public refreshMyList() {
        this.resetAllList();

        let limit: number = 50;
        let offset: number = 0;
        let search: string = this.searchText;

        this.get_list_data('all', limit, offset, search);
        this.get_list_data('pending', limit, offset, search);
        this.get_list_data('approved', limit, offset, search);
        this.get_list_data('completed', limit, offset, search);
        this.get_list_data('rejected', limit, offset, search);
        this.get_list_data('onprogress', limit, offset, search);
    }

    public get_list_data(type, limit, offset, search) {

        // this.http.get('https://private-6838bc-hokeba.apiary-mock.com/merchants/order/returnV2?type=all&query=&sort=&offset=0&limit=1').subscribe(result => {
        let t: any;
        if (type === 'all') {
            t = 'all';
        } else if (type === 'pending') {
            t = 'new';
        } else if (type === 'approved') {
            t = 'packed';
        } else if (type === 'completed') {
            t = 'delivered';
        } else if (type === 'rejected') {
            t = 'rejected';
        } else if (type === 'onprogress') {
            t = 'shipped';
        }
        this.http.get(apiDescriptor.url + 'merchants/order/returnV2?type=' + t +
            '&limit=' + limit +
            '&offset=' + offset +
            '&query=' + search).subscribe(result => {
            if (result.status === 200) {
                let d = JSON.parse(result['_body']);
                console.log('return ' + type,d);
                if (type === 'all') {
                    this.list_all = d.data;
                    this.num_all = d.data.length;
                } else if (type === 'pending') {
                    this.list_pending = d.data;
                    this.num_pending = d.data.length;
                } else if (type === 'approved') {
                    this.list_approved = d.data;
                    this.num_approved = d.data.length;
                } else if (type === 'completed') {
                    this.list_completed = d.data;
                    this.num_completed = d.data.length;
                } else if (type === 'rejected') {
                    this.list_rejected = d.data;
                    this.num_rejected = d.data.length;
                } else if (type === 'onprogress') {
                    this.list_onprogress = d.data;
                    this.num_onprogress = d.data.length;
                }
            }
        });
    }

    public popToast(type: string, title: string, content: string) {
        this.toasterService.pop(type, title, content);
    }

    public setTrackingNumber(id) {
        this.modal.prompt()
            .title('Enter Shipping Number')
            .size('lg')
            .showClose(true)
            .body('<div class="row">' +
                    '<div class="col-md-3">Shipping Number/Tracking ID</div>' +
                    '<div class="col-md-9"></div>' +
                '</div>'
            )
        .open()
        .catch((err: any) => console.log('ERROR: ' + err))
        .then((dialog: any) => { return dialog.result; })
        .then((result: any) => { this.addTrackingNumber(result, id); })
        .catch((err: any) => { console.log('ERROR2: ' + err); });

    }

    public addTrackingNumber(no, id) {
        console.log('no',no);
        console.log('id',id);
            var param = {
                tracking_number: no
                };
            this.http.patch(apiDescriptor.url + 'merchants/order/return/update/' + id, param).subscribe(result => {
                if (result.status === 200) {
                    this.refreshList();
                    // var d = JSON.parse(result['_body']);
                }
            });
    }

}
