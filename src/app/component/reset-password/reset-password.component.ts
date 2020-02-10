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
    selector: 'reset-password',
    template: require('./reset-password.component.html'),
    styleUrls: []
})

export class ResetPasswordComponent implements OnInit {

    public resetPasswordForm: FormGroup;
    showPassword: boolean = false;
    showConfirmPassword: boolean = false;
    id: string;
    showView: Boolean = false;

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
        let passwordPattern = new RegExp("^(?=[\x21-\x7E]*[0-9])(?=[\x21-\x7E]*[a-z])(?=[\x21-\x7E]*[\x21-\x2F|\x3A-\x40|\x5B-\x60|\x7B-\x7E])[\x21-\x7E]{6,}$")
        this.resetPasswordForm = fb.group({
            key: [null],
            password: [null, Validators.compose([Validators.required, Validators.minLength(6), Validators.pattern(passwordPattern)])],
            confirm_password: [null, Validators.compose([Validators.required, Validators.minLength(6), Validators.pattern(passwordPattern)])],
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

    clickShowPass() {
        this.showPassword = !this.showPassword;
    }

    clickShowConfirmPass() {
        this.showConfirmPassword = !this.showConfirmPassword;
    }
    
    ngOnInit() {
        this.activatedRoute.params.subscribe( param => {
            this.id = param['id']
        })
        this.activatedRoute.params.subscribe(param => {
            let data = {'key': param['id']}
            this.http.patch(apiDescriptor.url+'users/session/checkStatusResetPassowrd', data).subscribe(res => {
                let d = JSON.parse(res['_body']);
                this.showView = true;
                console.log(d)
            }, err => {
                let d = JSON.parse(err['_body']);
                if(d.data == false) {
                    this.router.navigate(['/login'])
                }
            })

        })
    }

    reset() {
        let data = this.resetPasswordForm.value;
        if(!this.resetPasswordForm.invalid) {
            if(data['password'] == data['confirm_password']) {
                this.resetPassword();
            } else {
                this.popToast('error', 'Reset Password', 'Password and Confirmation Password mismatch');
            }
        } else if( (data['password'] == null || data['password'] == '') && (data['confirm_password'] == null || data['confirm_password'] == '') ) {
            this.popToast('error', 'Reset Password', 'Password and Confirmation Password can not empty');
        } else if( (data['password'] == null || data['password'] == '') ) {
            this.popToast('error', 'Reset Password', 'Password can not empty');
        } else if( (data['confirm_password'] == null || data['confirm_password'] == '') ) {
            this.popToast('error', 'Reset Password', 'Confirmation Password can not empty');
        } else {
            this.popToast('error', 'Reset Password', 'Password or Confirmation Password Invalid');
        }
    }

    resetPassword() {
        let data = this.resetPasswordForm.value;
        data['key'] = this.id;
        console.log(data)
        
        this.http.patch(apiDescriptor.url+'users/session/reset_password', data).subscribe(res => {
            var d = JSON.parse(res['_body']);
            console.log(res.status)
            if (res.status == 200){
                this.popToast('success',' Reset Password','Password Successfully reseted');
                setTimeout(() => {
                    this.router.navigate(['/login']);
                }, 5000);
            } else {
                this.popToast('error', 'Reset Password', d.message);
            }
        }, error2 => {
            var d = JSON.parse(error2['_body']);
            console.log(d)
            this.popToast('error', 'Reset Password', d.message);
        });
    }
}