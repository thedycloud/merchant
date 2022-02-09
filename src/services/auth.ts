import {Injectable,OnInit} from "@angular/core";
import { Observable } from 'rxjs';
import { Subject } from 'rxjs/Subject';
import { HttpClient } from './http-client';
import { apiDescriptor } from '../app/globals';
import {AngularFire, AuthProviders, AuthMethods} from 'angularfire2';
import {CookieService} from 'angular2-cookie/core';
@Injectable()
export class AuthService implements OnInit{
    private subject = new Subject<any>();
    private token: string = '';
    private date;
    private emailVerif: any;
    private otpCode: any
    constructor(public af: AngularFire,private http: HttpClient,private _cookieService:CookieService) {
        // console.log('newAConstructs')
        this.subject.next();
    }
    public ngOnInit() {
        console.log('Initial Auth Service', this._cookieService.get('access_token'));
    }
    /**
    * Logs in the user
    * @returns {firebase.Promise<FirebaseAuthState>}
    */
    checkCredential(){
        this.date =  new Date(); 
        let exp_date;
            exp_date =  new Date(this._cookieService.get('merchant_expired_date'));

        if (this._cookieService.get('merchant_access_token') && this._cookieService.get('merchant_access_token').length>0 ){
            let at = {
                merchant_id: this._cookieService.get('merchant_id'),
                merchant_access_token: this._cookieService.get('merchant_access_token'),
                merchant_expired_date: this._cookieService.get('merchant_expired_date'),
                merchant_first_name: this._cookieService.get('merchant_first_name'),
                merchant_last_name: this._cookieService.get('merchant_last_name'),
                merchant_full_name: this._cookieService.get('merchant_full_name'),
                merchant_name: this._cookieService.get('merchant_name'),
                merchant_email: this._cookieService.get('merchant_email'),
                merchant_provider: this._cookieService.get('merchant_provider')
            }
            //this.token = this._cookieService.get('access_token');
            this.http.setToken(this._cookieService.get('merchant_access_token'));
            this.subject.next(at);
        }
        else {
            this.subject.next();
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
            me.http.post(apiDescriptor.url+'users/session/login/facebook',param).subscribe(result => {
                if (result.status == 200){
                    // console.log('authapi',result)
                    var d = JSON.parse(result['_body']);
                    let retval = {
                        access_token: d.data.access_token,
                        expired_date: d.data.expired_date,
                        first_name: d.data.profile_data.first_name,
                        last_name: d.data.profile_data.last_name,
                        full_name: d.data.profile_data.full_name,
                        email: d.data.profile_data.email,
                        provider: 'facebook'
                    }
                    //me.token = d.data.access_token;
                    me.http.setToken(d.data.access_token);

                    me.subject.next(retval);
                    me.setCookie(retval);

                }
            });

        });
    }
    loginWithGoogle() {
        var me = this;
        this.af.auth.login({
            provider: AuthProviders.Google,
            method: AuthMethods.Popup,
        }).then(function(result) {
            // console.log('loginWithGoogle',result)
            var param = {
              "access_token": result.google['accessToken'],
              "device_model": "Web",
              "device_type": "Web",
              "google_user_id": result.auth['providerData'][0].uid,
              "device_id": "",
              "first_name": result.auth['providerData'][0].displayName,
              "last_name": result.auth['providerData'][0].displayName,
              "full_name": result.auth['providerData'][0].displayName,
              "gender": "male"
            }

            // console.log('loginWithGoogle2',param)
            //me.af.auth.logout();
            me.http.post(apiDescriptor.url+'users/session/login/google',param).subscribe(result => {
                if (result.status == 200){
                    // console.log('authapi',result)
                    var d = JSON.parse(result['_body']);
                    let retval = {
                        access_token: d.data.access_token,
                        expired_date: d.data.expired_date,
                        first_name: d.data.profile_data.first_name,
                        last_name: d.data.profile_data.last_name,
                        full_name: d.data.profile_data.full_name,
                        email: d.data.profile_data.email,
                        provider: 'google'
                    }
                    //me.token = d.data.access_token;
                    me.http.setToken(d.data.access_token);

                    me.subject.next(retval);
                    me.setCookie(retval);

                }
            });

        });
    }
    loginWithEmail(par:Object){
        var param = par;
        param['device_model'] = 'linux';
        param['device_type'] = 'WEB';
        param['device_id'] = '123';
        // console.log(param)
        this.http.post(apiDescriptor.url+'merchants/session/login',param).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                console.log('authapi',d.data);
                let retval = {
                    merchant_id: d.data.profile_data.id,
                    merchant_access_token: d.data.access_token,
                    merchant_expired_date: d.data.expired_date,
                    merchant_first_name: d.data.profile_data.first_name,
                    merchant_last_name: d.data.profile_data.last_name,
                    merchant_full_name: d.data.profile_data.full_name,
                    merchant_email: d.data.profile_data.email,
                    merchant_name: d.data.profile_data.name,
                    merchant_country_id: d.data.profile_data.country_id,
                    merchant_provider: 'email'
                }
                //me.token = d.data.access_token;
                this.http.setToken(d.data.access_token);

                this.subject.next(retval);
                this.setCookie(retval);

            }
        }, error =>{
            var d = JSON.parse(error['_body']);
            this.subject.next({error:d.message});
        });
    }
    /**
    * Logs out the current user
    */
    logout() {
        // console.log('logout')
        //this.http.get(apiDescriptor.url+'users/session/logout').subscribe(result => {
        //    if (result.status == 200){
        //        console.log('logout',result)

                this.http.setToken('');
                this.subject.next();
                this.removeCookie();

                this.af.auth.logout();

        //    }
        //});
        //this.token = '';

    }

    auth(): Observable<any> {
        //console.log(this.af.auth);
        //console.log(this.af.auth['_authBackend']._fbAuth);
        //let ck = this._cookieService.get('provider');
        /*if (this._cookieService.get('access_token').length>0){
            let at = {
                access_token: this._cookieService.get('access_token'),
                expired_date: this._cookieService.get('expired_date'),
                first_name: this._cookieService.get('first_name'),
                last_name: this._cookieService.get('last_name'),
                full_name: this._cookieService.get('full_name'),
                email: this._cookieService.get('email'),
                provider: this._cookieService.get('provider')
            }
            this.subject.next(at);
        }*/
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

    setEmailVerif(data){
        this.emailVerif = data;
      }
    
      getEmailVerif(){
        let temp = this.emailVerif;
        this.clearData();
        return temp;
      }
    
      clearData(){
        this.emailVerif = undefined;
      }

      setOtpResetPassword(data){
        this.otpCode = data;
        console.log("service", this.otpCode);
      }
    
      getOtpResetPassword(){
        let temp1 = this.otpCode;
        this.clearDataa();
        return temp1;
      }
    
      clearDataa(){
        this.otpCode = undefined;
      }


    
    removeCookie(){
        this._cookieService['remove']('merchant_access_token');
        this._cookieService['remove']('merchant_expired_date');
        this._cookieService['remove']('merchant_first_name');
        this._cookieService['remove']('merchant_last_name');
        this._cookieService['remove']('merchant_full_name');
        this._cookieService['remove']('merchant_name');
        this._cookieService['remove']('merchant_email');
        this._cookieService['remove']('merchant_provider');
        this._cookieService['remove']('merchant_id');
        this._cookieService['remove']('merchant_country_id');
    }
}
