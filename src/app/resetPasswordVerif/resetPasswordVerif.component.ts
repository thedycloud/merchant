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
    selector: '[reset_password]',
    //templateUrl: './app/footer/footer.component.html'
    template: require('./resetPasswordVerif.view.html')
    // styleUrls: [ './home.component.css' ]
})
export class ResetPasswordVerifComponent implements OnInit,OnDestroy {
    private key: any;
    private toasterService: ToasterService;
    public supportedLangs: any[];
    errMsg:string = '';
    // subscription: Subscription;
    isSuccess: boolean;

    constructor(private _translate: TranslateService, private route: ActivatedRoute, private http: HttpClient,private router: Router,private au: AuthService, toasterService: ToasterService) {
        // this.subscription = this.au.auth().subscribe(message => {
        //     if (message){
        //         if (!message.error){
        //             this.router.navigateByUrl('/');
        //             this.subscription.unsubscribe();
        //         }
        //     }
        // });
        this.toasterService = toasterService;
    }

    public ngOnInit() {
      this.route.queryParams.subscribe(params => {
        // this.token = params.token;
        this.validateToken(params['token']);
      });
    }

    popToast(type:string,title:string,content:string) {
      this.toasterService.pop(type, title, content);
    }

    validateToken(token) {
      const param = {
        token
      };
      this.http.post(apiDescriptor.url+'merchants/session/reset_password',param).subscribe(result => {
        console.log(result.status);
        if(result.status == 200) {
          this.popToast('success','Reset password','Your password has been reset, please check your email');
          this.router.navigateByUrl('login');
        } else {
          this.popToast('error','Reset password','Error');
        }
      }, error => {
        this.popToast('error','Reset password','Error');
      });
    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          // this.subscription.unsubscribe();
    }


}
