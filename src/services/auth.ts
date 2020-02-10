import { Injectable,OnInit } from "@angular/core";
import { Observable } from 'rxjs';
import { Subject } from 'rxjs/Subject';
import { BehaviorSubject } from 'rxjs/BehaviorSubject'
import { HttpClient } from './http-client';
import { apiDescriptor } from '../app/globals';
import { AngularFire, AuthProviders, AuthMethods } from 'angularfire2';
import { CookieService } from 'angular2-cookie/core';
import { Router, RouterState } from '@angular/router';
import { PreviousRouteService } from './getPreviousUrl';

@Injectable()

export class AuthService implements OnInit{
    private subject = new BehaviorSubject<any>([]);
    private token: string = '';
    private date;
    constructor(public af: AngularFire,private http: HttpClient,private _cookieService:CookieService, private router: Router, private previousRouteService: PreviousRouteService) {
        this.subject.next('');
    }
    public ngOnInit() {}
    /**
    * Logs in the user
    * @returns {firebase.Promise<FirebaseAuthState>}
    */
    checkCredential(){
        this.date =  new Date(); 
        let exp_date;
            exp_date =  new Date(this._cookieService.get('expired_date'));

        if (this._cookieService.get('access_token') && this._cookieService.get('access_token').length>0){
            let at = {
                access_token: this._cookieService.get('access_token'),
                expired_date: this._cookieService.get('expired_date'),
                first_name: this._cookieService.get('first_name'),
                last_name: this._cookieService.get('last_name'),
                full_name: this._cookieService.get('full_name'),
                email: this._cookieService.get('email'),
                provider: this._cookieService.get('provider')
            }
            console.log(Date.parse(at.expired_date), Date.now());
            if(Date.parse(at.expired_date) < Date.now()){
                this.removeCookie();
                this.router.navigate(['/login']);
            } else {
                // this.token = this._cookieService.get('access_token');
                this.http.setToken(this._cookieService.get('access_token'));
                this.subject.next(at);
            }
        }
        

    }
    loginWithFacebook() {
        var me = this;
        this.af.auth.login({
            provider: AuthProviders.Facebook,
            method: AuthMethods.Popup,
        }).then(function(result) {
            var param = {
                "access_token": result.facebook['accessToken'],
                "device_model": "Web",
                "device_type": "Web",
                "facebook_user_id": result.auth['providerData'][0].uid,
                "device_id": ""
            }
            console.log(param)
            param['display_name'] = result.auth['providerData'][0].displayName;
            me.execLogin('facebook',param);

        });
    }
    loginWithGoogle() {
        var me = this;
        this.af.auth.login({
            provider: AuthProviders.Google,
            method: AuthMethods.Popup,
        }).then(function(result) {
            console.log('loginWithGoogle',result)
            var param = {
                "email": result.auth['email'],
                "full_name": result.auth['displayName'],
                "access_token": result.google['accessToken'],
                "device_model": "Web",
                "device_type": "Web",
                "google_user_id": result.auth['providerData'][0].uid,
                "device_id": "",
            }
            me.execLogin('google',param);
        });
    }
    loginWithEmail(par:Object){
        var param = par;
        param['device_model'] = 'WEB';
        param['device_type'] = 'WEB';
        param['device_id'] = '';

        this.execLogin('login',param);
    }
    /**
    * Logs out the current user
    */
    execLogin(type:string,param:Object){
        this.http.post(apiDescriptor.url+'users/session/'+(type=='login'?'login':'login/'+type+'_v2'),param).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                let retval = {
                    access_token: d.data.access_token,
                    expired_date: d.data.expired_date,
                    first_name: d.data.profile_data.first_name,
                    last_name: d.data.profile_data.last_name,
                    full_name: d.data.profile_data.full_name,
                    email: d.data.profile_data.email,
                    provider: (type=='login'?'email':type)
                }

                //me.token = d.data.access_token;
                this.http.setToken(d.data.access_token);
                this.subject.next(retval);
                this.setCookie(retval);
                setTimeout(() => {
                    let url = this.previousRouteService.getPreviousUrl();
                    console.log(url)
                    if(url == '/register') {
                        this.router.navigate(['/'])
                    } else if ( url.includes('/activate/')){
                        this.router.navigate(['/'])
                    }else {
                        this.router.navigate([url])
                    }
                }, 1000);

            } else {
                console.log('error', result)
            }
        }, error =>{
            var d = JSON.parse(error['_body']);
            if(type == 'google') {
                this.subject.next({error: error, data: param, type: type})
                // console.log('set register Google', param, 'type', type)
            } else if(type == 'facebook') {
                this.subject.next({error: error, data: param, type: type})
                // console.log('set register Facebook', param, 'type', type)
            } else {
                this.subject.next({error: d.message, data: param, type: (type == 'login'?'email':type)})
                // console.log('Error Login', param)
            }
            // if (type=='google') this.subject.next({error:error,data:param,type:'google'})
            // else if (type=='facebook') this.subject.next({error:error,data:param,type:'facebook'})
            // else this.subject.next({error:d.message,type:(type=='login'?'email':type)});

        });
    }
    logout() {
        this.http.get(apiDescriptor.url+'users/session/logout').subscribe(result => {
            if (result.status == 200){
                this.http.setToken('');
                this.subject.next('');
                this.removeCookie();
                this.af.auth.logout();
                this.router.navigate(['/'])
            }
        });
    }

    auth(): Observable<any> {
        return this.subject.asObservable();
    }

    setCookie(par:any) {
        // save credential to cookie
        for (var key in par){
            this._cookieService['put'](key,par[key]);
        }
    }
    getCookie() {
        // check cookie, set this.subject

    }
    getToken() {
        // check cookie, set this.subject
        return this.token;

    }
    removeCookie(){
        this._cookieService['remove']('access_token');
        this._cookieService['remove']('expired_date');
        this._cookieService['remove']('first_name');
        this._cookieService['remove']('last_name');
        this._cookieService['remove']('full_name');
        this._cookieService['remove']('email');
        this._cookieService['remove']('provider');
    }
}
