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
    selector: 'lookbook',
    template: require('./lookbook.component.html'),
    styleUrls: ['./lookbook.component.css']
})

export class LookbookComponent implements OnInit {
    
    public forgotPasswordForm: FormGroup;
    private toasterService: ToasterService;
    public subscription: Subscription;
    message: String;
    slug: String;
    catalog: {} = {
        id: '',
        name: '',
        slug: '',
        image: ''
    };
    product: any[];
    
    constructor(
        private http: HttpClient,
        private router: Router,
        toasterService: ToasterService,
        private titleService: Title,
        private au: AuthService,
        private activatedRoute: ActivatedRoute
    ) {
        this.toasterService = toasterService;
        this.activatedRoute.params.subscribe(param => {
            this.slug = param['slug'];
        })
    }

    ngOnInit() {
        this.getCatalogProduct();
    }
    // ngOnDestroy() {
    //     // unsubscribe to ensure no memory leaks
    //     this.subscription.unsubscribe();
    // }

    getCatalogProduct() {
        this.http.get(apiDescriptor.url+'users/cms/catalog/'+this.slug).subscribe(result => {
            let d = JSON.parse(result['_body']);
            this.catalog['id'] = d.data.id;
            this.catalog['name'] = d.data.name;
            this.catalog['slug'] = d.data.slug;
            this.catalog['image'] = d.data.image_url;
            this.product = [];
            for (let i = 0; i < d.data.product.length; i++) {
                let obj = {};
                let data = d.data.product[i]
                obj['id'] = data.id;
                obj['name'] = data.name;
                obj['slug'] = data.slug;
                obj['category_level_3_name'] = data.category_level_3_name;
                obj['short_description'] = data.short_description;
                obj['image_url'] = data.image_url;
                obj['banner_image_url'] = data.banner_image_url;
                obj['strike_through_display'] = data.strike_through_display;
                obj['price'] = data.price;
                obj['price_display'] = data.price_display;
                obj['discount_string'] = data.discount_string;
                obj['position'] = (((i+1) % 2) == 0);
                this.product.push(obj);
                console.log(i+1, (((i+1) % 2) == 0))
            }
            console.log('Result', this.product)
        })
    }

    popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }
    ngAfterViewInit(){
        $('.featured-slider').slick({
            infinite: true,
            speed: 300,
            slidesToShow: 6,
            slidesToScroll: 6,
            responsive: [
                {
                    breakpoint: 1024,
                    settings: {
                        slidesToShow: 3,
                        slidesToScroll: 3,
                        infinite: true,
                        dots: true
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
                }
            ]
        });
    }

    goToProduct(month) {
        alert('go to product on '+ month)
    }

    goToStatic(slug) {
        // alert('go to static page of '+ slug)
        this.router.navigate(['/static/'+slug])
    }

    subscribe() {
        // $('#subscribePopClose').click();
        // alert("subscribed");
    }
}