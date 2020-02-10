import { Component, OnInit, ViewContainerRef } from '@angular/core';
import { FormControl, FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Router, NavigationEnd,ActivatedRoute } from '@angular/router';
import { HttpClient } from '../../../services/http-client';
import { defaultLang, apiDescriptor } from '../../globals';
import { ToasterContainerComponent, ToasterService, ToasterConfig } from 'angular2-toaster';
import { Title } from '@angular/platform-browser';
import { ToastsManager } from 'ng2-toastr';

declare var $:any;

@Component({
    selector: 'forgot-password',
    template: require('./forgot-password.component.html'),
    styleUrls: ['./forgot-password.component.css']
})

export class ForgotPasswordComponent implements OnInit {
    
    public forgotPasswordForm: FormGroup;
    private toasterService: ToasterService;
    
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

        let emailPattern = new RegExp("^[_A-Za-z0-9-\\+]+(\\.[_A-Za-z0-9-]+)*@[A-Za-z0-9-]+(\\.[A-Za-z0-9]+)*(\\.[A-Za-z]{2,})$");
        this.forgotPasswordForm = fb.group({
            email: [null, Validators.compose([Validators.required, Validators.pattern(emailPattern)])],
        })
    }

    ngOnInit() {}
    popToast(type:string,title:string,content:string) {
        if(type == 'success') {
            this.toastr.success(content, title);
        } else if(type == 'error') {
            this.toastr.error(content, title);
        } else if(type == 'info') {
            this.toastr.info(content, title);
        } else if(type == 'warning') {
            this.toastr.warning(content, title);
        };
    }
    forgotPassword(){
        let data = this.forgotPasswordForm.value;
        this.http.post(apiDescriptor.url+'users/session/forgot_password', data).subscribe(result2 => {

            if (result2.status == 200){
                this.popToast('success','Forgot password','Email has been sent');
            }
            else {
                var d = JSON.parse(result2['_body']);
                this.popToast('error','Forgot password', 'Something Went Wrong');
            }
        }, error2 => {
            var d = JSON.parse(error2['_body']);
            this.popToast('error','Forgot password', 'Email not registered');
        });
    }
    goBack() {
        window.history.back();
    }
}