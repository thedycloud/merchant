import { Component, OnDestroy,OnInit } from '@angular/core';
//import { Router }            from '@angular/router';
import { TranslateService } from '../../translate';
import { apiDescriptor } from '../globals';
import { HttpClient } from '../../services/http-client';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import * as $ from 'jquery';

declare var require:(any);

@Component({
    // moduleId: module.id,
    selector: '[login]',
    //templateUrl: './app/footer/footer.component.html'
    template: require('./login.view.html'),
    // styleUrls: [ './home.component.css' ],
    // styleUrls: ['./login.view.css']
})
export class LoginComponent implements OnInit,OnDestroy {
    public orderStatusText: string;
    public sellOnHokebaText: string;
    public merchantCornerText: string;
    public customerCareText: string;
    public downloadAppText: string;
    public supportedLangs: any[];
    loginForm: FormGroup;
    errMsg:string = '';
    showPassword: boolean =  false;
    subscription: Subscription;
    urlFE: String;

    constructor(private _translate: TranslateService, private http: HttpClient,private router: Router,private au: AuthService) {
        this.urlFE = apiDescriptor.urlFE;
        this.subscription = this.au.auth().subscribe(message => {
            console.log('newAuth LoginComponent',message);
            if (message){
                if (!message.error){
                    // console.log('Valid');
                    this.router.navigateByUrl('/');
                    this.subscription.unsubscribe();
                }
            }

        });
    }

    public ngOnInit() {
        this.loginForm = new FormGroup({
          emailLogin: new FormControl('', [Validators.required, Validators.minLength(2)]),
          emailPassword: new FormControl('', [Validators.required])
        });

        $(".input-effect .effect").val("");

        $(".input-effect .effect").focusout(function(){
            if($(this).val() != ""){
            $(this).addClass("has-content");
            }else{
            $(this).removeClass("has-content");
            }
        });

    }
    
    private isCurrentLang(lang: string) {
        return lang === this._translate.currentLang;
    }

    private selectLang(lang: string) {
        // set default;
        this._translate.use(lang);
    }

    hitShowPassword(){
        if(this.showPassword == false){
            this.showPassword = true;
        }
        else{
            this.showPassword = false;
        }
    }

    private refreshText() {
        this.orderStatusText = this._translate.instant('order status');
        this.sellOnHokebaText = this._translate.instant('sell on hokeba');
        this.merchantCornerText = this._translate.instant('merchant corner');
        this.customerCareText = this._translate.instant('customer care');
        this.downloadAppText = this._translate.instant('download app');
    }
    private subscribeToLangChanged() {
        return this._translate.onLangChanged.subscribe(x => this.refreshText());
    }
    login(a){
        // console.log("console a : ", a)
        var param = {
            "userid": a._value.emailLogin,
            "password": a._value.emailPassword,
            "device_model": "WEB",
            "device_type": "WEB",
            "device_id": ""
        }

        this.au.loginWithEmail(param);
        
        /*this.http.post(apiDescriptor.url+'merchants/session/login',param).subscribe(result => {

            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                console.log('login',d)
                this.router.navigateByUrl('/');

            }
        },
         error => {
             console.log(error)
             var d = JSON.parse(error['_body'])
             this.errMsg = '* '+d.message;
         });*/

    }
    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }


}
