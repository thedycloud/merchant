import { Component, OnInit, ViewContainerRef } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router, NavigationEnd,ActivatedRoute } from '@angular/router';
import { HttpClient } from '../../../../../services/http-client';
import { defaultLang, apiDescriptor } from '../../../../globals';
import { ToasterContainerComponent, ToasterService, ToasterConfig } from 'angular2-toaster';
import { Title } from '@angular/platform-browser';
import { Subscription } from 'rxjs/Subscription';
import { AuthService } from '../../../../../services/auth';
import { ToastsManager } from 'ng2-toastr';
import { NgxSpinnerService } from 'ngx-spinner';

import { PageState, PaginateOptions } from 'ngx-paginate';

declare var require:(any);
declare var $:any;

@Component({
    selector: 'brands',
    template: require('./brands.component.html'),
    styleUrls: ['./brands.component.css']
})

export class BrandsComponent implements OnInit {
    
    private isEmpty:Boolean = false;
    subscription: Subscription;
    accessToken: string = undefined;
    drp: boolean = false;
    private user;
    brands: any[] = [];

    constructor(
        private http: HttpClient,
        private router: Router,
        toasterService: ToasterService,
        private titleService: Title,
        private au: AuthService,
        public toastr: ToastsManager,
        vcr: ViewContainerRef,
        private activatedRoute: ActivatedRoute,
        private spinner: NgxSpinnerService
    ) {
        this.subscription = this.au.auth().subscribe(message => {
            if (message){
                if (!message.error){
                    this.accessToken = message['access_token'];
                    this.user=message;
                    this.drp=true;
                }
            }
            else {
                this.drp=false;
                this.user = {
                    access_token: '',
                    email: undefined,
                    expired_date: '',
                    first_name: '',
                    full_name: '',
                    last_name: '',
                    provider: ''
                }
                this.accessToken = undefined;
            }
        });
        this.toastr.setRootViewContainerRef(vcr);
    }

    ngOnInit() {
        this.spinner.show();
        this.setBrand();
    }
    private setBrand() {
        this.http.get(apiDescriptor.url+'users/cms/brand/all').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.brands = d.data;
                setTimeout(() => {
                    /** spinner ends after 5 seconds */
                    this.spinner.hide();
                }, 3000);
            }
        });
    }

    goToDetail(slug) {
        this.router.navigate(['/shop-by-brands/'+slug]);
    }

    popToast(type:string,title:string,content:string) {
        if(type == 'success') {
            this.toastr.success(content, title);
        } else if(type == 'error') {
            this.toastr.error(content, title);
        } else if(type == 'info') {
            this.toastr.info(content, title);
        } else if(type == 'warning') {
            this.toastr.warning(content, title);
        }
    }


    ngAfterViewInit(){
    }
}