import { Component, OnInit, OnDestroy } from '@angular/core';
import { /** defaultLang, */ apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, /** Validators */ } from '@angular/forms';
import { /** ToasterContainerComponent, */ ToasterService } from 'angular2-toaster';
// import { Angular2Csv } from 'angular2-csv/Angular2-csv';

declare var require: (any);
declare var $: any;

@Component({
    selector: 'manage-product',
    template: require('./list.view.html')
})
export class PromotionComponent implements OnInit, OnDestroy {
    public searchForm: FormGroup;
    public list: any[];
    public list_all: any[];
    public list_open: any[];
    public list_active: any[];
    public list_review: any[];
    public list_expired: any[];
    public list_rejected: any[];
    public list_approved: any[];
    public list_my_all: any[];
    public list_my_open: any[];
    public list_my_active: any[];
    public list_my_review: any[];
    public list_my_expired: any[];
    public list_header: any[] = ['Banner', 'Promo Name', 'Start', 'End', 'Product', 'Status', 'Actions'];
    public list_my_header: any[] = ['Start', 'End', 'Promotion', 'Pending', 'Approved', 'Rejected', 'Status', 'Actions'];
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
    public list_product: any[];
    public searchText: string = '';
    // public importFile;
    // public importFile2: string;

    private toasterService: ToasterService;
    private content: any[];

    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService,
        toasterService: ToasterService,
        ) {
            this.subscription = this.au.auth().subscribe(message => {
                // console.log('newAuth HeaderMain2', message);
                if (message) {
                    if (!message.error) {
                        this.user=message;
                        this.token = message.merchant_access_token;
                    }

                }
                else {
                    // console.log('masuk else')
                    this.user = {
                        merchant_access_token: '',
                        merchant_email: undefined,
                        merchant_expired_date: '',
                        merchant_first_name: '',
                        merchant_full_name: '',
                        merchant_last_name: '',
                        merchant_provider: ''
                    }
                    this.router.navigateByUrl('login');
                }

            });
            this.toasterService = toasterService;
        }

    public ngOnInit() {
        this.au.checkCredential();

        this.searchForm = new FormGroup({
          query: new FormControl('')
        });

        let limit: number = 50;
        let offset: number = 0;
        let search: string = this.searchText;

        this.get_list_data('all', limit, offset, search);
        this.get_list_data('open', limit, offset, search);
        this.get_list_data('review2', limit, offset, search);
        this.get_list_data('expired', limit, offset, search);
        this.get_list_data('reject', limit, offset, search);
        this.get_list_data('approve', limit, offset, search);

        this.get_list_data_my('all', limit, offset, search);
        this.get_list_data_my('open', limit, offset, search);
        this.get_list_data_my('active', limit, offset, search);
        this.get_list_data_my('review2', limit, offset, search);
        this.get_list_data_my('expired', limit, offset, search);

    }

    public popToast(type: string, title: string, content: string) {
        this.toasterService.pop(type, title, content);
    }

    public resetAllList() {
        this.list_all = [];
        this.list_open = [];
        this.list_active = [];
        this.list_review = [];
        this.list_expired = [];
        this.list_rejected = [];
        this.list_approved = [];
    }

    public resetMyList() {
        this.list_my_all = [];
        this.list_my_open = [];
        this.list_my_active = [];
        this.list_my_review = [];
        this.list_my_expired = [];
    }

    public searchList(a) {
        // console.log(a);
        this.resetAllList();
        this.resetMyList();

        let limit: number = 50;
        let offset: number = 0;
        let search: string = this.searchText = a._value.query;

        this.get_list_data('all', limit, offset, search);
        this.get_list_data('open', limit, offset, search);
        this.get_list_data('review2', limit, offset, search);
        this.get_list_data('expired', limit, offset, search);
        this.get_list_data('reject', limit, offset, search);
        this.get_list_data('approve', limit, offset, search);
        this.get_list_data_my('all', limit, offset, search);
        this.get_list_data_my('open', limit, offset, search);
        this.get_list_data_my('active', limit, offset, search);
        this.get_list_data_my('review2', limit, offset, search);
        this.get_list_data_my('expired', limit, offset, search);

    }

    public refreshList() {
        this.resetAllList();

        let limit: number = 50;
        let offset: number = 0;
        let search: string = this.searchText;

        this.get_list_data('all', limit, offset, search);
        this.get_list_data('open', limit, offset, search);
        this.get_list_data('review2', limit, offset, search);
        this.get_list_data('expired', limit, offset, search);
        this.get_list_data('reject', limit, offset, search);
        this.get_list_data('approve', limit, offset, search);
    }

    public refreshMyList() {
        this.resetAllList();

        let limit: number = 50;
        let offset: number = 0;
        let search: string = this.searchText;

        this.get_list_data_my('all', limit, offset, search);
        this.get_list_data_my('open', limit, offset, search);
        this.get_list_data_my('active', limit, offset, search);
        this.get_list_data_my('review2', limit, offset, search);
        this.get_list_data_my('expired', limit, offset, search);
    }

    public get_list_data(type, limit, offset, search) {
        // console.log('search', search);
        
        this.http.get(apiDescriptor.url + 'merchants/cms/all_promo?type=' + type + '&limit=' + limit + '&offset=' + offset + '&query=' + search).subscribe(result => {
            // this.http.get('https://private-6838bc-hokeba.apiary-mock.com/merchants/all_promo/?type=' + type + '&query=&sort=&offset=0&limit=5').subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body'])
                // console.log('Data : ', d.data);
                // console.log('all_promo ' + type, d);
                if (type === 'all') {
                    this.list_all = d.data;
                } else if (type === 'open') {
                    this.list_open = d.data;
                } else if (type === 'review2') {
                    this.list_review = d.data;
                } else if (type === 'expired') {
                    this.list_expired = d.data;
                } else if (type === 'reject') {
                    this.list_rejected = d.data;
                } else if (type === 'approve') {
                    this.list_approved = d.data;
                }
            }
        });
    }

    public get_list_data_my(type, limit, offset, search) {

        this.http.get(apiDescriptor.url + 'merchants/cms/my_promo?type=' + type + '&limit=' + limit + '&offset=' + offset + '&query=' + search).subscribe(result => {
        // this.http.get('https://private-6838bc-hokeba.apiary-mock.com/merchants/my_promo/?type=' + type + '&query=&sort=&offset=0&limit=10').subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body'])
                // console.log('my_promo', d);
                if (type === 'all') {
                    this.list_my_all = d.data;
                } else if (type === 'open') {
                    this.list_my_open = d.data;
                } else if (type === 'active') {
                    this.list_my_active = d.data;
                } else if (type === 'review2') {
                    this.list_my_review = d.data;
                } else if (type === 'expired') {
                    this.list_my_expired = d.data;
                }
            }
        });
    }

    public updateStatus(e, id) {
        // console.log(id);
        // console.log(e.target.checked);
        var param = {
            active: e.target.checked
            }
        this.http.patch(apiDescriptor.url + 'merchants/products/' + id + '/update_status', param).subscribe(result => {
            if (result.status === 200) {
                this.refreshList();
                // var d = JSON.parse(result['_body']);
            }
        });
    }

    public setListType(type) {
        this.listType = type;
    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }
}
