import { Component, OnDestroy,OnInit } from '@angular/core';
//import { Router }            from '@angular/router';
import { TranslateService } from '../../translate';
import { defaultLang,apiDescriptor } from '../globals';
import { HttpClient } from '../../services/http-client';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router,ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { ToasterContainerComponent, ToasterService} from 'angular2-toaster';

declare var require:(any);

@Component({
    // moduleId: module.id,
    selector: '[reset-password]',
    //templateUrl: './app/footer/footer.component.html'
    template: require('./resetPassword.view.html')
    // styleUrls: [ './home.component.css' ]
})
export class ResetPasswordComponent implements OnInit,OnDestroy {
    private key: any;
    private toasterService: ToasterService;
    public supportedLangs: any[];
    resetPasswordForm: FormGroup;
    errMsg:string = '';
    subscription: Subscription;
    sub: any;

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
        this.resetPasswordForm = new FormGroup({
          new_password: new FormControl('', [Validators.required, Validators.minLength(8)]),
          confirm_new_password: new FormControl('', [Validators.required, Validators.minLength(8)])
        });
        this.sub = this.route.params.subscribe(params => {
            this.key = params['key'];
        });
    }

    popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }

    submitForm(a) {
         var param = {
             "password": a._value.new_password,
             "confirm_password": a._value.confirm_new_password,
             "key": this.key
         };

        this.http.patch(apiDescriptor.url+'merchants/session/reset_password',param).subscribe(result2 => {
            if (result2.status == 200){
                console.log(result2)
                    this.resetPasswordForm.reset();
                    this.popToast('success','Reset password','Your new password has been saved');
                    this.router.navigateByUrl('login');
                }else{
                    var d = JSON.parse(result2['_body']);
                    this.popToast('error','Reset password',d.message);
                }
            }, error2 => {
                var d = JSON.parse(error2['_body']);
                this.popToast('error','Reset password',d.message);
            }
        );
    }


    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }


}
