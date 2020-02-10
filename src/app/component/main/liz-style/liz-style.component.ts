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
    selector: 'liz-style',
    template: require('./liz-style.component.html'),
    styleUrls: ['./liz-style.component.css']
})

export class LizStyleComponent implements OnInit {
    
    public forgotPasswordForm: FormGroup;
    private toasterService: ToasterService;
    public subscription: Subscription;
    message: String;
    catalogs: any[] = [];

    stories: any[] = [{id: 1}, {id: 2}, {id: 3}, {id: 4}, {id: 5}, {id: 6}]
    
    constructor(
        private http: HttpClient,
        private router: Router,
        toasterService: ToasterService,
        private titleService: Title,
        private au: AuthService,
        private activatedRoute: ActivatedRoute
    ) {
        this.toasterService = toasterService;
    }

    ngOnInit() {
        this.getCatalogue();
    }
    // ngOnDestroy() {
    //     // unsubscribe to ensure no memory leaks
    //     this.subscription.unsubscribe();
    // }
    popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }

    getCatalogue() {
        this.http.get(apiDescriptor.url+'users/cms/catalog').subscribe(result => {
            let d = JSON.parse(result['_body']);
            for (let i = 0; i < d.data.length; i++) {
                this.catalogs.push(d.data[i]);
            }
            console.log(this.catalogs)
        })
    }

    ngAfterViewInit(){
        setTimeout(() => {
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
        }, 1000);
    }

    goToProduct(slug) {
        // alert('go to product on '+ month)
        this.router.navigate(['/lookbook/'+slug])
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