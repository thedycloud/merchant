import { Component, OnDestroy,OnInit } from '@angular/core';
//import { Router }            from '@angular/router';
import { TranslateService } from '../../translate';
import { apiDescriptor } from '../globals';
import { HttpClient } from '../../services/http-client';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router,ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { ToasterService} from 'angular2-toaster';
import * as $ from 'jquery';

declare var require:(any);

@Component({
    // moduleId: module.id,
    selector: '[forgot-password]',
    //templateUrl: './app/footer/footer.component.html'
    template: require('./forgotPassword.view.html')
    // styleUrls: [ './home.component.css' ]
})
export class ForgotPasswordComponent implements OnInit,OnDestroy {
    private toasterService: ToasterService;
    public supportedLangs: any[];
    loginForm: FormGroup;
    errMsg:string = '';
    subscription: Subscription;
    sub: any;

    constructor(private _translate: TranslateService, private route: ActivatedRoute, private http: HttpClient,private router: Router,private au: AuthService, toasterService: ToasterService) {
        this.subscription = this.au.auth().subscribe(message => {
            if (message){
                if (!message.error){
                    // console.log('Valid');
                    this.router.navigateByUrl('/');
                    this.subscription.unsubscribe();
                }
            }
        });
        this.toasterService = toasterService;
    }

    public ngOnInit() {
        this.loginForm = new FormGroup({
          emailLogin: new FormControl('', [Validators.required, Validators.minLength(2)])
        });
        $(".input-effect .effect").focusout(function(){
            if($(this).val() != ""){
            $(this).addClass("has-content");
            }else{
            $(this).removeClass("has-content");
            }
        });
    }

    popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }

    forgotPassword(a){

        // this.popToast('success','Forgot password','Email has been sent');

        var param = {
            "email": a._value.emailLogin
        };

        this.http.post(apiDescriptor.url+'merchants/session/send_otp_forgotpassword',param).subscribe(result2 => {
            if (result2.status == 200){
                this.popToast('success','Forgot password','Email has been sent');
                this.au.setEmailVerif(a._value.emailLogin);
                this.router.navigateByUrl('/forgotpassword-otp');

            }
            else {
                var d = JSON.parse(result2['_body']);
                this.popToast('error','Forgot password',d.message);
            }
        }, error2 => {
            var d = JSON.parse(error2['_body']);
            this.popToast('error','Forgot password',d.message);
        });
    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }


}
