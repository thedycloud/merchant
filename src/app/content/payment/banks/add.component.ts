import { Component, OnInit, OnDestroy } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../../globals';
import { HttpClient } from '../../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, FormArray, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ToasterContainerComponent, ToasterService} from 'angular2-toaster';
declare var require:(any);
declare var $:any;


@Component({
    selector: 'add-bank',
    template: require('./add.view.html')
})
export class AddBankComponent implements OnInit, OnDestroy {
    private toasterService: ToasterService;
    // public mask = numberMask;

    addBankForm: FormGroup;
    sub: any;
    token: string = '';

    subscription: Subscription;
    user:Object = {
         merchant_access_token: '',
         merchant_email: undefined,
         merchant_expired_date: '',
         merchant_first_name: '',
         merchant_full_name: '',
         merchant_last_name: '',
         merchant_provider: ''
     };
     content: any;
     private selectUndefinedOptionValue:any;
     accountName: any;
     accountNumber: any;
     bankName: any;
     size_guide: any;

    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService,
        toasterService: ToasterService) {
            this.subscription = this.au.auth().subscribe(message => {
                if (message){
                    if (!message.error){
                        this.user=message;
                        this.token = message.merchant_access_token;
                    }
                }
                else {
                    this.user = {
                        merchant_access_token: '',
                        merchant_email: undefined,
                        merchant_expired_date: '',
                        merchant_first_name: '',
                        merchant_full_name: '',
                        merchant_last_name: '',
                        merchant_provider: ''
                    }
                    this.router.navigateByUrl('login');
                }

            });
            this.toasterService = toasterService;
        }

    public ngOnInit() {

        this.au.checkCredential();

        this.http.setToken('');

        this.addBankForm = new FormGroup({
          name: new FormControl('', [Validators.required, Validators.maxLength(70)]),
          bankName: new FormControl('', [Validators.required]),
          accountName: new FormControl('', [Validators.required]),
          accountNumber: new FormControl('', [Validators.required])
        });

    }

    public popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }

    private addBank(a,submit_type){

        var param = {
            bank_name: a._value.bankName,
            account_name: a._value.accountName,
            account_number: a._value.accountNumber,
            images: ""
        }
        console.log('param',param);
        this.http.setToken(this.token);
        this.http.post(apiDescriptor.url+'supplier/add/banks',param).subscribe(result => {
            this.router.navigateByUrl('bank-list');
            this.popToast('success','Add Bank','New Bank has been added');
          },
          error => {
              console.log(error);
              var d = JSON.parse(error['_body']);
              this.popToast('error','Add Bank','An error occured. ' + d.message);
              $('#save').prop('disabled', false);
              $('#save-new').prop('disabled', false);
              $('#save-duplicate').prop('disabled', false);
          });
    }

    ngOnDestroy() {
        // unsubscribe to ensure no memory leaks
        this.subscription.unsubscribe();
    }    

}
