import { Component, OnInit, ViewContainerRef } from '@angular/core';
import { FormControl, FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Router, NavigationEnd,ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs/Subscription';
import { AppState } from '../../app.service';
import { AngularFire, AuthProviders, AuthMethods } from 'angularfire2';
import { AuthService } from '../../../services/auth';
import { CartService } from '../../../services/cart-service';
import { HttpClient } from '../../../services/http-client';
import { defaultLang, apiDescriptor } from '../../globals';
import { Title } from '@angular/platform-browser';
import { ToastsManager } from 'ng2-toastr';
import { CookieService } from 'angular2-cookie/core';

declare var $:any;

@Component({
    selector: 'login',
    template: require('./login.component.html'),
    styleUrls: ['./login.component.css']
})

export class LoginComponent implements OnInit {
    
    rememberMeClicked: boolean = false;
    show: boolean = false;
  
    loginForm: FormGroup;
    public subscription: Subscription;
    private loginType:Object = {type:'',uid:''};
    message: String;

    constructor(
        private au: AuthService,
        fb: FormBuilder,
        public toastr: ToastsManager,
        vcr: ViewContainerRef,
        public router: Router,
        private _cookieService:CookieService
    ) {
        let email_username = this._cookieService.get('email_username') ? this._cookieService.get('email_username') : null ;
        this.loginForm = fb.group({
            email: [email_username != null ? email_username : null , Validators.compose([Validators.required, Validators.pattern(new RegExp('\S*'))])],
            password: [null, Validators.compose([Validators.required])]
        });
        this.subscription = this.au.auth().subscribe(message => {
            if (message){
                if (message.error){
                    if (message.type=='email'){
                        this.message = message.error;
                        this.popToast('error', 'Login', message.error)
                    }
                } else {
                    this.popToast('success', 'Login', 'Success Logged In')
                }
            }
        });
        this.toastr.setRootViewContainerRef(vcr);
    }

    ngOnDestroy() {
        // unsubscribe to ensure no memory leaks
        this.subscription.unsubscribe();
    }
    ngOnInit() {
        this.au.checkCredential();
        // $("#btn-login").one('click', function (event) {  
        //     event.preventDefault();
        //     //do something
        //     $(this).prop('disabled', true);
        // });
    }

    clickRememberMe() {
        this.rememberMeClicked = !this.rememberMeClicked;
    }

    clickShowPass() {
        this.show = !this.show;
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
    public login(type:string){
        if (type=='fb'){
            this.au.loginWithFacebook();
            var me = this;
        }
        else if (type=='google'){
            this.au.loginWithGoogle();
            
        }
        else if (type=='email'){
            let data = this.loginForm.value;
            if(data['email'] == null && data['password'] == null) {
                this.popToast('error', 'Login', 'Email/Username and Password can not empty');
                $('#btn-login').prop("disabled", false);
            } else if((data['email'] == null || data['email'] == '') && (data['password'] != null || data['password'] == '')) {
                this.popToast('error', 'Login', 'Email/Username can not empty');
                $('#btn-login').prop("disabled", false);
            } else if((data['password'] == null || data['password'] == '') && (data['email'] != null || data['email'] == '')) {
                this.popToast('error', 'Login', 'Password can not empty');
            } else {
                if(data['email'].match(new RegExp('^([0-9])([0-9])*$'))) {
                    console.log('is valid', data['email'].match(new RegExp('([0-9])([0-9])*$')))
                    this.popToast('error', 'Login', 'Phone Number not valid, must contains +62');
                    $('#btn-login').prop("disabled", false);
                } else {
                    if(this.rememberMeClicked == true) {
                        this.au.setCookie({'email_username': data['email']});
                    } else {
                        this._cookieService['remove']('email_username');
                    }
                    this.au.loginWithEmail({email: data['email'],password: data['password']});
                    $('#btn-login').prop("disabled", true);

                }
            }
        }
    }
}