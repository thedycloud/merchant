import { Component, OnInit, OnDestroy } from '@angular/core';
import { /** defaultLang, */ apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';

import {CookieService} from 'angular2-cookie/core';
import { FormGroup } from '@angular/forms';


declare var require: (any);

interface DistributeType {
    code: string;
    date_sent: string;
    date_received: string;
    receiver: string;
    note: string;
    status: string;
}

@Component({
    selector: 'detail-distribute-product',
    template: require('./detaildistributeproduct.view.html')
})
export class DetailDistributeProductComponent implements OnInit, OnDestroy {

    private oriPage_items_distribute_product: any[];

    private currentPage_items_distribute_product: number = 0;

    private offset_items_distribute_product: number = 0;

    private limit_items_distribute_product: number = 5;

    private total_items_distribute_product: number;

    private dotPage_items_distribute_product: boolean = false;

    public config_items_distribute_product: Object = {id: 'items_distribute_product', itemsPerPage: 5, currentPage: 1};

    // private toasterService: ToasterService;
    private content: any[];
    searchForm: FormGroup;

    public distribute_product: DistributeType;

    public coba: string = "asdasa"

    list_item_distribute_product: any[];

    loader: boolean = false;
    loaderInstock: boolean = false;

    searchText:string = '';

    public user: Object = {
         merchant_access_token: '',
         merchant_email: undefined,
         merchant_expired_date: '',
         merchant_first_name: '',
         merchant_full_name: '',
         merchant_last_name: '',
         merchant_provider: ''
    };

    public subscription: Subscription;
    public sub: any;
    public token: string = '';

    private id: any;

    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private cookieServices: CookieService,
        private au: AuthService) {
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

        }

    public ngOnInit() {

        this.au.checkCredential();
        this.sub = this.route.params.subscribe(params => {
            this.id = params['id'];
        });

        this.http.get(apiDescriptor.url + 'merchants/distribute/' + this.id + '/detail').subscribe(result => {
            if (result.status === 200) {
                let d = JSON.parse(result['_body']);

                console.log('Data Detail : ', d.data);
                
                this.distribute_product.code = d.data.code;
                this.distribute_product.date_sent = d.data.date_sent;
                this.distribute_product.date_received = d.data.date_received;
                this.distribute_product.receiver = d.data.receiver;
                this.distribute_product.note = d.data.note;
                this.distribute_product.status = d.data.status;

                console.log('Detail : ', this.distribute_product);

            }
        });

        this.get_list_items_distribute_product();

        

    }

    get_list_items_distribute_product() {

        this.http.get(apiDescriptor.url + 'merchants/distribute/' + this.id + '/items?query&offset=0&limit=10').subscribe(result => {
            if (result.status === 200) {
                let d = JSON.parse(result['_body']);

                console.log('Data List Item : ', d.data);

                this.list_item_distribute_product = d.data;
                
                // this.distribute_product.code = d.data.code;
                // this.distribute_product.date_sent = d.data.date_sent;
                // this.distribute_product.date_received = d.data.date_received;
                // this.distribute_product.receiver = d.data.receiver;
                // this.distribute_product.note = d.data.note;
                // this.distribute_product.status = d.data.status;

                // console.log('Detail : ', this.distribute_product);

            }
        });

    }

    // popToast(type: string, title: string, content: string) {
    //     this.toasterService.pop(type, title, content);
    // }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

}
