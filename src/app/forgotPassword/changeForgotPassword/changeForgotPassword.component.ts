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
import { passwordPattern } from '../../helpers/regex';
import * as $ from 'jquery';


declare var require:(any);
// declare var $:any;

@Component({
    // moduleId: module.id,
    selector: '[changeForgotPassword]',
    //templateUrl: './app/footer/footer.component.html'
    template: require('./changeForgotPassword.view.html')
    // styleUrls: [ './home.component.css' ]
})
export class ChangeForgotPasswordComponent implements OnInit,OnDestroy {
    emailVerif = this.au.getEmailVerif()
    otpCode = this.au.getOtpResetPassword();
    private toasterService: ToasterService;
    public supportedLangs: any[];
    changePasswordForm: FormGroup;
    showPassword: boolean =  false;
    showConfirmPassword: boolean =  false;
    errMsg:string = '';
    subscription: Subscription;
    sub: any;
    timeLeft: number = 30;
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
        
        this.changePasswordForm = new FormGroup({
            password: new FormControl('', [Validators.required, Validators.pattern('^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$')]),
            confirm_password: new FormControl('', [Validators.required, Validators.minLength(9)]),
        });

        this.startTimer()

        // console.log("OTP CFP : ", this.otpCode);
        // console.log("AU : ", this.au);
        // console.log("Email Verify CFP : ", this.emailVerif)
        
        // $('#otpCode').keyup(function(e){ 
        //     if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
        //         return false;
        //     }
        //     this.value = this.value.replace(/[^0-9\.]/g,'');
        // });

        $(".input-effect .effect").val("");
  
        $(".input-effect .effect").focusout(function(){
            if($(this).val() != ""){
            $(this).addClass("has-content");
            }else{
            $(this).removeClass("has-content");
            }
        });

    }

    hitShowPassword(){
        if(this.showPassword == false){
            this.showPassword = true;
        }
        else{
            this.showPassword = false;
        }
    }

    hitShowConfirmPassword(){
        if(this.showConfirmPassword == false){
            this.showConfirmPassword = true;
        }
        else{
            this.showConfirmPassword = false;
        }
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
            // console.log("stop");
        } 
        },1000)
        
    }

    pauseTimer() {
        clearInterval(this.interval);
    }

    resendCode(){
    }

    sendPasswordChange(a){
        var param = {
            "email": this.emailVerif,
            "new_password": a._value.password,
            "confirm_password" : a._value.confirm_password,
            "otp" : this.otpCode
        };

        if(param.new_password != param.confirm_password) {
            this.popToast('error', 'Reset Password', 'Password does not match');
            return;
        }

        const regex = new RegExp(passwordPattern);
        if(!regex.test(param.new_password)) {
            this.popToast('error', 'Reset Password', 'Invalid Password');
            return;
        }

        // console.log("Email : ", this.emailVerif);
        // console.log("Code OTP Accepted : ", this.otpCode);

        this.http.post(apiDescriptor.url+'merchants/session/change_forgotpassword',param).subscribe(result2 => {
            if (result2.status == 200 ){
                var d = JSON.parse(result2['_body']);
                if(d.data.message = "Success"){
                    this.popToast('success','OTP',d.data.deskripsi);
                    this.router.navigateByUrl('login');
                    this.au.setEmailVerif(a._value.email);
                    this.au.setEmailVerif(a._value.email);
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
            if (d.message == "Password must be at least 6 character, has no whitespace, and have at least 3 variations from uppercase, lowercase, number, or symbol") {
                this.popToast('error','OTP', 'Invalid Password');
            } else {
                this.popToast('error','OTP',d.message);
            }
        });
    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }


}
