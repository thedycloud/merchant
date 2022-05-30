import { Component, OnInit, OnDestroy } from '@angular/core';
import { /** defaultLang, */ apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';

import {CookieService} from 'angular2-cookie/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ToasterService } from 'angular2-toaster';
// import { forEach } from '@angular/router/src/utils/collection';
// import { database } from 'firebase';


declare var require: (any);

@Component({
    selector: 'detail-distribute-product',
    template: require('./detail.view.html')
})
export class DetailDistributeProductComponent implements OnInit, OnDestroy {

    private toasterService: ToasterService;
    private content: any[];
    public saveItemDistributeForm: FormGroup = new FormGroup({});
    public distribute_product: any = {};

    list_item_distribute_product: any[];

    total_items_distribute_product: number;

    loader: boolean = false;
    loaderInstock: boolean = false;

    public item_distribute: any = {};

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

        this.get_detail_distribute_product();

        this.get_list_items_distribute_product();


        console.log(this.saveItemDistributeForm);
        // this.saveItemDistributeForm = new FormGroup({
        //   quentity: new FormControl('', [Validators.required]),
        // });

    }

    get_detail_distribute_product() {

        this.http.get(apiDescriptor.url + 'merchants/distribute/' + this.id + '/detail').subscribe(result => {
            if (result.status === 200) {
                let d = JSON.parse(result['_body']);

                // console.log('Data Detail : ', d.data);
                
                this.distribute_product.code = d.data.code;
                this.distribute_product.date_sent = d.data.date_sent;
                this.distribute_product.date_received = d.data.date_received;
                this.distribute_product.receiver = d.data.receiver;
                this.distribute_product.note = d.data.note;
                this.distribute_product.status = d.data.status;

                // console.log('Detail : ', this.distribute_product);

            }
        });

    }

    get_list_items_distribute_product() {

        this.http.get(apiDescriptor.url + 'merchants/distribute/' + this.id + '/items?query&offset=0&limit=10').subscribe(result => {
            if (result.status === 200) {
                let d = JSON.parse(result['_body']);

                console.log('Data List Item : ', d.data);

                this.list_item_distribute_product = d.data;
                this.total_items_distribute_product = d.meta.total;

                d.data.forEach(item => {
                    this.saveItemDistributeForm.addControl('product[' + item.id + ']', new FormControl('', [Validators.required]))
                });
            }
        });

    }

    public save_item_distribute(a) {
        let item = this.item_distribute;
        let items_distribute = [];

        console.log('Total Item : ', this.total_items_distribute_product);

        console.log(this.list_item_distribute_product);
        console.log(a._value);
        console.log(this.saveItemDistributeForm);

        for (let obj of this.list_item_distribute_product) {
            const field = this.saveItemDistributeForm.controls['product[' + obj.id + ']'];
            if(field && field.value != '') {
                items_distribute.push({
                    id: obj.id,
                    quantity: field.value,
                    note: obj.note
                });
            }
        }   
        // for (let obj of this.list_item_distribute_product) {
        //     if (a._value.quentity != "" && a._value.quentity != null) {
        //         item = {
        //             id: obj.id,
        //             // quantity: obj.quantity_received,
        //             quantity: a._value.quentity,
        //             note: obj.note,
        //         }
        //         items_distribute.push(item);
        //     } else {
        //         console.log('false');
        //     }
            
        // }

        let param = {
            id: this.id,
            receiver: this.user.merchant_name,
            items: items_distribute,
        };

        console.log(param);

        // if (this.total_items_distribute_product == items_distribute.length) {
        //     this.http.post(apiDescriptor.url + 'merchants/distribute/save', param).subscribe(result => {
        //         // console.log(result);
        //         if (result.status === 200) {
        //             let d = JSON.parse(result['_body']);
        //             // console.log('Data : ', d);
        //             this.popToast('success', 'Received Distribute Product', 'Your request has been sent. ');
        //             this.router.navigateByUrl('/manage-product');
        //         }
        //     },
        //     error => {
        //         // console.log(error);
        //         let d = JSON.parse(error['_body']);
        //         this.popToast('error', 'Received Distribute Product', 'An error occured. ' + d.message);
        //     });
        // } else {
        //     console.log('tidak dapat nge post data!');
        // }

    }

    popToast(type: string, title: string, content: string) {
        this.toasterService.pop(type, title, content);
    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

}
