import { Component, OnInit, ViewContainerRef } from '@angular/core';
import { FormControl, FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Router, NavigationEnd,ActivatedRoute } from '@angular/router';
import { HttpClient } from '../../../services/http-client';
import { defaultLang, apiDescriptor } from '../../globals';
import { ToasterContainerComponent, ToasterService, ToasterConfig } from 'angular2-toaster';
import { Title } from '@angular/platform-browser';
import { ToastsManager } from 'ng2-toastr';

@Component({
    selector: 'activate',
    template: require('./activate.component.html'),
    styleUrls: []
})

export class ActivateComponent implements OnInit {
    id: string;

    constructor(
        private http: HttpClient,
        private router: Router,
        public toastr: ToastsManager,
        vcr: ViewContainerRef,
        private titleService: Title,
        private activatedRoute: ActivatedRoute,
        fb: FormBuilder
    ) {
        this.toastr.setRootViewContainerRef(vcr);



    }

    ngOnInit() {
        this.activatedRoute.params.subscribe(params => {
            this.id = params['id'];
            this.http.patch(apiDescriptor.url+'users/session/activate', {"code": this.id}).subscribe(res => {
                var d = JSON.parse(res['_body']);
                if (res.status == 200){
                    this.popToast('success',' Activation','Account Activation, Account activated successfully');
                    setTimeout(() => {
                        this.router.navigate(['/login']);
                    }, 5000);
                } else {
                    this.popToast('error', 'Activation', d.message);
                    setTimeout(() => {
                        this.router.navigate(['/login']);
                    }, 5000);
                }
            }, error2 => {
                var d = JSON.parse(error2['_body']);
                this.popToast('error', 'Activation', d.message);
                setTimeout(() => {
                    this.router.navigate(['/login']);
                }, 5000);
            });
        }, error => {
            this.router.navigate(['/login'])
        });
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

    activation() {
        this.activatedRoute.params.subscribe(params => {
            this.id = params['id'];
            this.http.patch(apiDescriptor.url+'users/session/activate', {"code": this.id}).subscribe(res => {
                var d = JSON.parse(res['_body']);
                if (res.status == 200){
                    this.popToast('success',' Activation','Account Activation, Account activated successfully');
                    setTimeout(() => {
                        this.router.navigate(['/login']);
                    }, 5000);
                } else {
                    this.popToast('error', 'Activation', 'Account already activated');
                    setTimeout(() => {
                        this.router.navigate(['/login']);
                    }, 5000);
                }
            }, error2 => {
                var d = JSON.parse(error2['_body']);
                this.popToast('error', 'Activation', 'Account already activated');
                setTimeout(() => {
                    this.router.navigate(['/login']);
                }, 5000);
            });
        }, error => {
            this.router.navigate(['/login'])
        });
    }
}
