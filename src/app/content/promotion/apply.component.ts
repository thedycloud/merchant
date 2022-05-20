import { Component, OnInit, OnDestroy } from '@angular/core';
import { /** defaultLang, */ apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, /** FormArray, FormBuilder, */ Validators, /** ReactiveFormsModule */ } from '@angular/forms';
import { /** ToasterContainerComponent, */ ToasterService } from 'angular2-toaster';

declare var require: (any);
declare var $: any;

@Component({
    selector: 'apply-product-promotion',
    template: require('./apply.view.html')
})
export class ApplyPromotionComponent implements OnInit, OnDestroy {

    public applyProductForm: FormGroup;
    public sub: any;
    public token: string = '';

    public subscription: Subscription;
    public user: Object = {
         merchant_access_token: '',
         merchant_email: undefined,
         merchant_expired_date: '',
         merchant_first_name: '',
         merchant_full_name: '',
         merchant_last_name: '',
         merchant_provider: ''
    };
    public product_ids = {};
    public list_product: any[];

    private toasterService: ToasterService;
    private promo_id: any;
    private promo: any = {};

    select_product: boolean;

    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService,
        toasterService: ToasterService) {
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
        }

    public ngOnInit() {

        this.au.checkCredential();
        this.sub = this.route.params.subscribe(params => {
            this.promo_id = params['id'];
            // console.log('edit_id', this.id);
        });

        this.get_promo_product();
        this.get_promo();

        this.applyProductForm = new FormGroup({
          prod_id: new FormControl('', [Validators.required]),
        });

    }

    public popToast(type: string, title: string, content: string) {
        this.toasterService.pop(type, title, content);
    }

    public get_promo_product() {
        // this.http.get(apiDescriptor.url + 'merchants/my_promo?type=' + type + '&limit=' + limit + '&offset=' + offset + '&query=' + search).subscribe(result => {
        this.http.get(apiDescriptor.url + 'merchants/cms/promo_product_list?promoId=' + this.promo_id + '&limit=1000&offset=0&query=').subscribe(result => {
            if (result.status === 200) {
                let d = JSON.parse(result['_body']);
                this.list_product = d.data;
                // console.log('prods', d.data);
            }
        });
    }

    public get_promo() {
        this.http.get(apiDescriptor.url + 'merchants/cms/promo/' + this.promo_id).subscribe(result => {
            if (result.status === 200) {
                let d = JSON.parse(result['_body']);
                this.promo = d.data;
                // console.log(this.promo);
            }
        });
    }

    check = () => {
        // console.log('Check ID : ', id);
        // type ProductType = {id: any};
        // let prod_ids: ProductType[];
        
        // if (id != null) {
        //     for (let obj in prod_ids) {
                
        //     }
        //     prod_ids.push({id: id})
        // }
        
        // prod_ids.entries;
        
        let objAttr = this.product_ids;
        let par_ids = [];
        let value_key = false;

        for (let key in objAttr) {
          if (objAttr.hasOwnProperty(key)) {
            if (objAttr[key] !== undefined && objAttr[key] !== '') {
            //   delete objAttr[key];
              par_ids.push({"product_id": key});
              console.log('Selected Product ID : ', key);
              console.log('Product ID List : ', objAttr[key]);
              value_key = !objAttr[key];
              console.log('Value Key : ', value_key);
            }
          }
        };

        // console.log('Product ID List : ', this.product_ids);
        // console.log('Product ID List : ', par_ids);


        // this.select_product = this.applyProductForm. == null ? true : false;
    }

    public apply_product(a) {
        let objAttr = this.product_ids;
        let par_ids = [];

        for (let key in objAttr) {
          if (objAttr.hasOwnProperty(key)) {
            if (objAttr[key] !== undefined && objAttr[key] !== '') {
              // delete objAttr[key];
              par_ids.push({"product_id": key});
              console.log('Selected Product ID : ', key);
            }
          }
        };

        // console.log(par_ids);
        let param = {
            promo_id: this.promo_id,
            type: "",
            products: par_ids
        };

        // console.log(param);

        this.http.post(apiDescriptor.url + 'merchants/cms/promo_apply_product', param).subscribe(result => {
            console.log(result);
            if (result.status === 200) {
                let d = JSON.parse(result['_body']);
                // console.log(d);
                this.popToast('success', 'Apply Product Promotion', 'Your request has been sent. ');
                this.router.navigateByUrl('/promotion');
            }
        },
        error => {
            // console.log(error);
            let d = JSON.parse(error['_body']);
            this.popToast('error', 'Apply Product Promotion', 'An error occured. ' + d.message);
        });

    }

    public removeProduct(id) {
        // console.log(id);
        let par_ids = [];
        par_ids.push({"product_id": id});
        let param = {
            promo_id: this.promo_id,
            products: par_ids,
            type: 'delete'
          };
        this.http.post(apiDescriptor.url + 'merchants/cms/promo_apply_product', param).subscribe(result => {
            // console.log(result);
            if (result.status === 200) {
                let d = JSON.parse(result['_body']);
                console.log(d);
                this.popToast('success', 'Remove Product Promotion', 'Your product has been removed. ');
                this.get_promo_product();
            }
        },
        error => {
            // console.log(error);
            let d = JSON.parse(error['_body']);
            this.popToast('error', 'Remove Product Promotion', 'An error occured. ' + d.message);
        });

    }

    public ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

}
