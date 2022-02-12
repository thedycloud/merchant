import { Component, OnInit, OnDestroy } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';

import {CookieService} from 'angular2-cookie/core';


declare var require: (any);
declare var $: any;

@Component({
    selector: 'detail-product',
    template: require('./detail.view.html')
})
export class DetailProductComponent implements OnInit, OnDestroy {

    public url1: string = '';
    public url2: string = '';
    public url3: string = '';
    public url4: string = '';
    public url5: string = '';
    public productImages: any[] = [];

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
    private product: any = {};
    
    countryStatus: any;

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

        this.http.get(apiDescriptor.url + 'merchants/products/' +  this.id).subscribe(result => {
            if (result.status === 200) {
                let d = JSON.parse(result['_body']);
                let dt = d.data;
                console.log(dt);
                this.product.name = dt.name;
                this.product.metaTitle = dt.meta_title;
                this.product.metaKeyword = dt.meta_keyword;
                this.product.metaDescription = dt.meta_description;
                // this.product.brand = dt.brand.name;
                this.product.currency = dt.currency;
                this.product.price = dt.price;
                this.product.min_price = dt.min_price;
                this.product.max_price = dt.max_price;
                this.product.discount = dt.discount;
                this.product.discount_type = dt.discount_type_s === '' ? ' - ' : dt.discount_type_s === '1' ? dt.currency + ' ' + dt.discount : dt.discount + '%' ;
                this.product.discount_valid_from = dt.discount_active_from_s;
                this.product.discount_valid_to = dt.discount_active_to_s;
                this.product.discount_period = dt.discount_type_s === '' ? ' - ' : 'From ' + dt.discount_active_from_s + ' until ' + dt.discount_active_to_s;
                this.product.weight_type = 'gram';
                this.product.weight = dt.product_details[0].weight;
                this.product.min_order = dt.min_order;
                console.log("minorder",this.product.min_order);
                this.product.dimension_x = dt.product_details[0].dimension_x;
                this.product.dimension_y = dt.product_details[0].dimension_y;
                this.product.dimension_z = dt.product_details[0].dimension_z;
                this.product.diameter = dt.product_details[0].diameter;
                this.product.number_of_diamond = dt.product_details[0].number_of_diamond;
                this.product.diamond_color = dt.product_details[0].diamond_color;
                this.product.diamond_clarity = dt.product_details[0].diamond_clarity;
                this.product.stamp = dt.product_details[0].stamp;
                this.product.kadar = dt.product_details[0].kadar;
                this.product.weight_of_gold = dt.product_details[0].weight_of_gold;
                this.product.sum_carat_of_gold = dt.product_details[0].sum_carat_of_gold;
                this.product.weight_of_gold_plus_diamond = dt.product_details[0].weight_of_gold_plus_diamond;
                this.product.certificate = dt.product_details[0].certificate;
                this.product.short_desc = dt.product_details[0].short_description;
                this.product.long_desc = dt.product_details[0].description;
                this.product.inside_box = dt.product_details[0].what_in_the_box;
                this.product.size_guide = dt.product_details[0].size_guide;
                this.product.msds_doc_image_url = dt.msds_doc_image_url;
                this.product.msds_doc_url = dt.msds_doc_url;
                console.log("broc",this.product.msds_doc_image_url);
                console.log("pdf",this.product.msds_doc_url);
                this.product.category_1 = dt.categories1[0].name;
                this.product.hs_code = dt.hs_code;
                this.product.packaging_size = dt.packaging_size;
                this.product.dimension = dt.product_details[0].dimension;
                this.product.classification_good = dt.classification_good;
                this.productImages = dt.product_details[0].product_images;
                this.product.category_2 = dt.categories2[0];
                this.product.category_3 = dt.categories[0];
                console.log("ct3",this.product.category_3);
                this.product.prod_attributes = dt.product_details[0].attributes_s;
                this.product.short_descriptions = dt.short_descriptions;
                this.product.warranty = dt.product_details[0].warranty;
                console.log("hscode",this.product.hs_code);

                // this.categories1Selected = dt.categories1[0].id;
                // this.categories2Selected = dt.categories2[0].id;
                // this.categories3Selected = dt.categories[0].id;
                console.log(this.product);
            }
        });

        this.http.setToken('');
        this.getListCat1();

        var country = this.cookieServices.get('merchant_country_id');
        if(country == '100'){
            this.countryStatus = "local";
        }
        else{
            this.countryStatus = "international";
        }
        console.log("countryStatus", this.countryStatus);


        this.http.setToken('');
        // this.http.get(apiDescriptor.url + 'users/cms/brand').subscribe(result => {
        //     if (result.status === 200) {
        //         var d = JSON.parse(result['_body'])
        //         this.brands = [];
        //         for (var i = 0;i<d.data.length;i +  + ) {
        //             this.brands.push({id: d.data[i].id, name: d.data[i].name});
        //         }
        //     }
        // });

    }

    // popToast(type: string, title: string, content: string) {
    //     this.toasterService.pop(type, title, content);
    // }

    private loadProductImages() {
        // console.log('img2', this.productImages);
        for (let i = 0; i < this.productImages.length; i++) {
            if (this.productImages[i].thumbnail_image_url !== '') {
                if (i === 0) {
                    this.url1 = this.productImages[i].thumbnail_image_url;
                } else if (i === 1) {
                    this.url2 = this.productImages[i].thumbnail_image_url;
                } else if (i === 2) {
                    this.url3 = this.productImages[i].thumbnail_image_url;
                } else if (i === 3) {
                    this.url4 = this.productImages[i].thumbnail_image_url;
                } else if (i === 4) {
                    this.url5 = this.productImages[i].thumbnail_image_url;
                }
            }
        }
    }

    private getListCat1() {
        // this.category = []
        this.http.get(apiDescriptor.url + 'users/cms/categories').subscribe(result => {
            if (result.status === 200) {
                let d = JSON.parse(result['_body']);
                // this.category = d.data;
                // this.setCategory1();
                // this.setCategory2(this.categories1Selected);
                // this.setCategory3(this.categories2Selected);
                this.patchForm();
                // console.log('attr_val', this.attr_val);
            }
        });
    }

    private patchForm() {
      this.loadProductImages();
    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

}
