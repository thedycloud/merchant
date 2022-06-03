import { Component, OnInit, OnDestroy } from '@angular/core';
import { /** defaultLang, */ apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';

import {CookieService} from 'angular2-cookie/core';
import { /** FormArray, FormBuilder, */ FormControl, FormGroup, Validators } from '@angular/forms';
import { ToasterService } from 'angular2-toaster';


declare var require: (any);

@Component({
    selector: 'detail-distribute-product',
    template: require('./detail.view.html')
})
export class DetailDistributeProductComponent implements OnInit, OnDestroy {
    
    private toasterService: ToasterService;
    private content: any[];
    public saveItemDistributeForm: FormGroup = new FormGroup({});
    public receiverForm: FormGroup = new FormGroup({});
    public distribute_product: any = {};

    list_item_distribute_product: any[];

    total_items_distribute_product: number;

    loader: boolean = false;
    loaderInstock: boolean = false;

    public user: any = {
        merchant_access_token: '',
        merchant_email: undefined,
        merchant_expired_date: '',
        merchant_first_name: '',
        merchant_full_name: '',
        merchant_last_name: '',
        merchant_name: '',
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
        toasterService: ToasterService,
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
            this.toasterService = toasterService;
    }

    public ngOnInit() {

        this.au.checkCredential();
        this.sub = this.route.params.subscribe(params => {
            this.id = params['id'];
        });

        this.receiverForm = new FormGroup({receiver: new FormControl('', [Validators.required])})

        this.get_detail_distribute_product();

        this.get_list_items_distribute_product();

    }

    get_detail_distribute_product() {

        this.http.get(apiDescriptor.url + 'merchants/distribute/' + this.id + '/detail').subscribe(result => {
            if (result.status === 200) {
                let d = JSON.parse(result['_body']);
                
                this.distribute_product.code = d.data.code;
                this.distribute_product.date_sent = d.data.date_sent;
                this.distribute_product.date_received = d.data.date_received;
                this.receiverForm.controls['receiver'].setValue(d.data.receiver == null ? this.user.merchant_name : d.data.receiver);
                this.distribute_product.note = d.data.note;
                this.distribute_product.status = d.data.status;

            }
        });

    }

    get_list_items_distribute_product() {

        this.http.get(apiDescriptor.url + 'merchants/distribute/' + this.id + '/items?query&offset=0&limit=10').subscribe(result => {
            if (result.status === 200) {
                let d = JSON.parse(result['_body']);

                this.list_item_distribute_product = d.data;
                this.total_items_distribute_product = d.meta.total;

                d.data.forEach(item => {
                    this.saveItemDistributeForm.addControl('product[' + item.id + ']', new FormControl('', [Validators.required]))
                });
            }
        });

    }

    public save_item_distribute(a) {
        let items_distribute = [];

        for (let obj of this.list_item_distribute_product) {
            const field = this.saveItemDistributeForm.controls['product[' + obj.id + ']'];
            items_distribute.push({
                id: obj.id,
                quantity: field.value != '' ? field.value : 0,
                note: obj.note
            });
        }

        let param = {
            id: this.id,
            receiver: this.receiverForm.controls['receiver'].value,
            items: items_distribute,
        };

        if (this.receiverForm.controls['receiver'].value != null && this.total_items_distribute_product == items_distribute.length) {
            this.http.post(apiDescriptor.url + 'merchants/distribute/save', param).subscribe(result => {
                if (result.status === 200) {
                    let d = JSON.parse(result['_body']);

                    this.popToast('success', 'Received Distribute Product', 'Your request has been sent. ');
                    this.router.navigateByUrl('/manage-product');
                }
            },
            error => {
                let d = JSON.parse(error['_body']);
                this.popToast('error', 'Received Distribute Product', 'An error occured. ' + d.message);
            });
        }
    }

    popToast(type: string, title: string, content: string) {
        this.toasterService.pop(type, title, content);
    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

}
