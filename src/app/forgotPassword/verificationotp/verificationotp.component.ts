import { Component, OnDestroy,OnInit } from '@angular/core';
//import { Router }            from '@angular/router';
import { TranslateService } from '../../../translate';
import { defaultLang,apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router,ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { ToasterContainerComponent, ToasterService} from 'angular2-toaster';


declare var require:(any);
declare var $:any;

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
    interval;

    constructor(private _translate: TranslateService, private route: ActivatedRoute, private http: HttpClient,private router: Router,private au: AuthService, toasterService: ToasterService) {
        this.subscription = this.au.auth().subscribe(message => {
            if (message){
                if (!message.error){
                    console.log('Valid');
                    this.router.navigateByUrl('/');
                    this.subscription.unsubscribe();
                }
            }
        });
        this.toasterService = toasterService;
    }

    public ngOnInit() {
        this.otpForm = new FormGroup({
          otpCode: new FormControl('', [Validators.required, Validators.minLength(2)])
        });
        console.log("email verif",this.emailVerif);
        this.startTimer()

        // $('#otpCode').keyup(function(e){ 
        //     if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
        //         return false;
        //     }
        //     this.value = this.value.replace(/[^0-9\.]/g,'');
        // });
    }

    popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }

    startTimer() {
    this.interval = setInterval(() => {
      if(this.timeLeft > 0) {
        this.timeLeft--;
      }
      if(this.timeLeft == 0) {
        this.pauseTimer()
        console.log("stop");
      } 
    },1000)
    
  }

  pauseTimer() {
    clearInterval(this.interval);
  }

  resendCode(){
  }

    sendOtp(a){
        var param = {
            "email": this.emailVerif,
            "otp" : a._value.otpCode
        };
        

        this.http.post(apiDescriptor.url+'supplier/verifyotpforgotpassword',param).subscribe(result2 => {
            if (result2.status == 200 ){
                var d = JSON.parse(result2['_body']);
                if(d.data.message = "Success"){
                    this.popToast('success','OTP',d.data.deskripsi);
                    this.au.setEmailVerif(this.emailVerif);
                    this.au.setOtpResetPassword(a._value.otpCode);
                    console.log("otpsent", a._value.otpCode);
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
