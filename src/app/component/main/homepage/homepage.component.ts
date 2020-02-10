import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router, NavigationEnd,ActivatedRoute } from '@angular/router';
import { HttpClient } from '../../../../services/http-client';
import { defaultLang, apiDescriptor } from '../../../globals';
import { ToasterContainerComponent, ToasterService, ToasterConfig } from 'angular2-toaster';
import { Title } from '@angular/platform-browser';
import { Subscription } from 'rxjs/Subscription';
import { AuthService } from '../../../../services/auth';

declare var $:any;

@Component({
    selector: 'homepage',
    template: require('./homepage.component.html'),
    styleUrls: ['./homepage.component.css']
})

export class HomepageComponent implements OnInit {
    
    public forgotPasswordForm: FormGroup;
    private toasterService: ToasterService;
    public subscription: Subscription;
    message: String;
    newProduct: any;
    isEmpty: boolean;
    
    constructor(
        private http: HttpClient,
        private router: Router,
        toasterService: ToasterService,
        private titleService: Title,
        private au: AuthService,
        private activatedRoute: ActivatedRoute
    ) {
        this.toasterService = toasterService;
        // this.subscription = this.au.auth().subscribe(message => {
        //     if (message){
        //         if (!message.error) {
        //             this.popToast('success', 'Login', 'Welcome '+message.full_name)
        //         }
        //     } else {}
        // });
    }

    ngOnInit() {
        this.listProductNew();
    }

    private listProductNew() {
        let urina = apiDescriptor.url+'users/cms/most_popular';
        // let urina = apiDescriptor.url+'users/products/search?category_id=0&brand_id=0&seller_id=0&limit=100&offset=0&filter=&sort=['+JSON.stringify(this.sort)+']'
        this.http.get(urina).subscribe(result2 => {
            if (result2.status == 200){
                var d = JSON.parse(result2['_body']);
                if (d.data.length == 0){
                    this.isEmpty = true
                } else {
                    this.isEmpty = false
                    var pro = []
                    this.newProduct = []
                    // var idx = 0;
                    for (var i=0;i<d.data.length;i++){
                        console.log(d.data)
                        var obj = {}
                        obj['image_main'] = d.data[i]['image_src'];
                        obj['num_of_order'] = d.data[i]['product_id'].num_of_order
                        obj['num_of_review'] = d.data[i]['product_id'].num_of_review
                        obj['price'] = d.data[i]['product_id'].price
                        obj['price_discount'] = d.data[i]['product_id'].price_discount
                        obj['product_id'] = d.data[i]['product_id'].id
                        obj['product_slug'] = d.data[i]['product_id'].slug
                        obj['product_name'] = d.data[i]['product_id'].name
                        obj['brand_name'] = d.data[i]['brand_name']
                        obj['seller_name'] = d.data[i]['product_id'].seller.seller_name
                        obj['currency'] = d.data[i]['product_id'].currency
                        obj['discount'] = d.data[i]['product_id'].discount
                        if (d.data[i]['product_id'].discount_type=='0'){
                            obj['pDisplay'] = d.data[i]['product_id'].price
                            obj['pType'] = false;
                        }
                        else {
                            obj['pDisplay'] = d.data[i]['product_id'].price_display
                            obj['pBefore'] = d.data[i]['product_id'].price
                            obj['pType'] = true;
                            if (d.data[i]['product_id'].discount_type==1){
                                obj['pDType'] = '';
                            }
                            else {
                                obj['pDType'] = '%';
                            }
     
                        }
                        if(d.data[i]['product_id'].discount>0){
                            obj['is_discount'] = true;
                        }
                        else {
                            obj['is_discount'] = false;
                        }
                        
                        pro.push(obj);
                        this.newProduct.push(obj)
                        console.log('productlist',obj)
                    }

                }
    //            this.setCarousel();
            }

        },
        error2 => {
            console.log(error2);
        });
    }
    
    ngOnDestroy() {
        // unsubscribe to ensure no memory leaks
        // this.subscription.unsubscribe();
    }
    popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }
    ngAfterViewInit(){
        setTimeout(() => {
            $('.whatsnew-slider').slick({
                infinite: true,
                speed: 300,
                slidesToShow: 5,
                slidesToScroll: 5,
                responsive: [{
                    breakpoint: 1024,
                    settings: {
                        slidesToShow: 3,
                        slidesToScroll: 3,
                        infinite: true
                    }
			    },
			    {
                    breakpoint: 600,
                    settings: {
                        slidesToShow: 2,
                        slidesToScroll: 2
                    }
			    },
			    {
                    breakpoint: 480,
                    settings: {
                        slidesToShow: 1,
                        slidesToScroll: 1
                    }
			    }]
            });
        //     $('#subscribePopButton').click();
        }, 1000);    
    }

    subscribe() {
        // $('#subscribePopClose').click();
        // alert("subscribed");
    }
}