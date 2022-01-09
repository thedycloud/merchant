import { Component, OnInit, OnDestroy } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router,ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';

declare var require:(any);
declare var $:(any);

@Component({
    selector: 'dashboard',
    template: require('./dashboard.view.html')
})
export class DashboardComponent implements OnInit, OnDestroy {
    public products: any = {};
    public orders: any = {};
    public sales: any = {};
    public promotions: any[];
    public best_selling: any[];
    public recent_additions: any[];
    public top_trending: any[];
    public sub: any;
    public subscription: Subscription;
    user: Object = {
         merchant_access_token: '',
         merchant_email: undefined,
         merchant_expired_date: '',
         merchant_first_name: '',
         merchant_full_name: '',
         merchant_last_name: '',
         merchant_provider: ''
     };
    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService) {
            this.subscription = this.au.auth().subscribe(message => {
                console.log("isi balikan", message);
                // console.log('newAuth HeaderMain2',message);
                if (message){
                    if (!message.error){
                        this.user=message;
                        //this.drp=true;
                        // console.log('user',this.user)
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
        }

    public ngOnInit() {
        this.au.checkCredential();

        this.get_dashboard();
        this.get_promotion();

        var me = this;
        setTimeout(function(){
            me.setCarousel();
        },100);
    }

    public get_dashboard(){
        this.http.get(apiDescriptor.url + 'merchants/dashboard').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                // console.log('dashboard',d.data);
                this.products = d.data.products;
                this.orders = d.data.order_summary2;
                this.best_selling = d.data.recommendations.best_selling;
                this.recent_additions = d.data.recommendations.recent_additions;
                this.top_trending = d.data.recommendations.top_trending;
                this.sales = d.data.sales_data;
            }
        });
    }

    public get_promotion(){
        this.http.get(apiDescriptor.url + 'merchants/cms/all_promo?type=open&limit=2&offset=0').subscribe(result => {
        // this.http.get('https://private-6838bc-hokeba.apiary-mock.com/merchants/my_promo/?type=' + type + '&query=&sort=&offset=0&limit=10').subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body'])
                // console.log('my_promo', d);
                this.promotions = d.data;
            }
        });
    }

    public setCarousel(){
        $(".owl-carousel").owlCarousel('destroy');
        $("#bestselling-carousel").owlCarousel({
            loop:true,
            margin:0,
            responsiveClass:true,
            responsive:{
                0:{
                    items:1,
                    nav:true
                },
                600:{
                    items:3,
                    nav:false
                },
                1000:{
                    items:4,
                    nav:true,
                    loop:false
                }
            }
        });
        $("#toptrending-carousel").owlCarousel({
            loop:true,
            margin:0,
            responsiveClass:true,
            responsive:{
                0:{
                    items:1,
                    nav:true
                },
                600:{
                    items:3,
                    nav:false
                },
                1000:{
                    items:4,
                    nav:true,
                    loop:false
                }
            }
        });
        $("#recentadditions-carousel").owlCarousel({
            loop:true,
            margin:0,
            responsiveClass:true,
            responsive:{
                0:{
                    items:1,
                    nav:true
                },
                600:{
                    items:3,
                    nav:false
                },
                1000:{
                    items:4,
                    nav:true,
                    loop:false
                }
            }
        });
    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }


}
