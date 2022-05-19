import { Component, OnDestroy,OnInit } from '@angular/core';
//import { Router }            from '@angular/router';
import { TranslateService } from '../../../translate';
import { apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router,ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { ToasterService} from 'angular2-toaster';
import * as $ from 'jquery';


declare var require:(any);
// declare var $:any;

@Component({
    // moduleId: module.id,
    selector: '[verification-otp]',
    //templateUrl: './app/footer/footer.component.html'
    template: require('./verificationotp.view.html')
    // styleUrls: [ './home.component.css' ]
})
export class OtpForgotPasswordComponent implements OnInit,OnDestroy {
    emailVerif = this.au.getEmailVerif();
    private toasterService: ToasterService;
    public supportedLangs: any[];
    otpForm: FormGroup;
    errMsg:string = '';
    subscription: Subscription;
    sub: any;
    timeLeft: number = 30;
    zero: number = null;
    interval;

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
        this.otpForm = new FormGroup({
            first: new FormControl('', [Validators.required]),
            sec: new FormControl('', [Validators.required]),
            third: new FormControl('', [Validators.required]),
            fourth: new FormControl('', [Validators.required])
        });

        // console.log('Ini OTP : ', this.otpForm)

        this.startTimer()

        // $('#otpCode').keyup(function(e){
        //     if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
        //         return false;
        //     }
        //     this.value = this.value.replace(/[^0-9\.]/g,'');
        // });
    }

    // private clickEvent(x, last) {
    //     if(x.target.value.length){
    //         document.getElementById(last).focus();
    //       }
    // }

    popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }


    startTimer() {
        this.interval = setInterval(() => {
        if(this.timeLeft > 0) {
            this.timeLeft--;

            if (this.timeLeft == 9) {
                this.zero = 0;
                // console.log('Zero : ', this.zero);
            }
            // console.log('Time Left : ', this.timeLeft);
        }
        if(this.timeLeft == 0) {
            this.pauseTimer()
            // console.log('Time Left : ', this.timeLeft);
        }
        },1000)
    }

    pauseTimer() {
        clearInterval(this.interval);
    }

    resendCode(){

    }

    sendOtp(a){
        const first = a._value.first;
        const sec = a._value.sec;
        const third = a._value.third;
        const fourth = a._value.fourth;

        // console.log(`Code OTP : ${first}${sec}${third}${fourth}${fifth}${sixth}`);
        const otp = `${first}${sec}${third}${fourth}`;
        var param = {
            "email": this.emailVerif,
            "otp" : `${first}${sec}${third}${fourth}`
        };


        this.http.post(apiDescriptor.url+'supplier/verifyotpforgotpassword',param).subscribe(result2 => {
            if (result2.status == 200 ){
                var d = JSON.parse(result2['_body']);
                if(d.data.message = "Success"){
                    this.popToast('success','OTP',d.data.deskripsi);
                    this.au.setEmailVerif(this.emailVerif);
                    this.au.setOtpResetPassword(param.otp);

                    // console.log("otpsent", a._value.otpCode);

                    $("div").removeClass("modal-backdrop in");

                    this.router.navigateByUrl('/resetPassword');
                }
                else{
                    this.popToast('error','OTP',d.data.deskripsi);
                }
            }
            else {
                var d = JSON.parse(result2['_body']);
                this.popToast('error','OTP',d.message);
            }
        }, error2 => {
            var d = JSON.parse(error2['_body']);
            this.popToast('error','OTP',d.message);
        });
    }

    reSendOtp(){

      this.timeLeft = 30;
      this.startTimer();
        var param = {
            "email": this.emailVerif
        };

        this.http.post(apiDescriptor.url+'merchants/session/send_otp_forgotpassword',param).subscribe(result2 => {
            if (result2.status == 200 ){
                var d = JSON.parse(result2['_body']);
                if(d.data.message = "Success"){
                    this.popToast('success','OTP',d.data.deskripsi);
                }
                else{
                    this.popToast('error','OTP',d.data.deskripsi);
                }
            }
            else {
                var d = JSON.parse(result2['_body']);
                this.popToast('error','OTP',d.message);
            }
        }, error2 => {
            var d = JSON.parse(error2['_body']);
            this.popToast('error','OTP',d.message);
        });
    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }


}
