import { Component, OnInit, OnDestroy } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../../globals';
import { HttpClient } from '../../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, FormArray, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ToasterContainerComponent, ToasterService} from 'angular2-toaster';
import {CookieService} from 'angular2-cookie/core';
declare var require:(any);
declare var $:any;


@Component({
    selector: 'edit-bank',
    template: require('./edit.view.html')
})
export class EditBankComponent implements OnInit, OnDestroy {
    private toasterService: ToasterService;
    // public mask = numberMask;

    id: any;
    supplierId:any;
    editBankForm: FormGroup;
    sub: any;
    token: string = '';
    private banks: any = {};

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
        private cookieServices: CookieService,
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
        this.supplierId = this.cookieServices.get('merchant_id');
        this.sub = this.route.params.subscribe(params => {
            this.id = params['id'];
            console.log('idfromparam',this.id);
        });

        this.http.setToken('');
        this.getDetailBank();

        this.editBankForm = new FormGroup({
          bankName: new FormControl('', [Validators.required]),
          accountName: new FormControl('', [Validators.required]),
          accountNumber: new FormControl('', [Validators.required])
        });

    }

    public popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }

    private getDetailBank(){
        this.http.setToken(this.token);
        this.http.get(apiDescriptor.url+'supplier/banks/'+this.supplierId).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                var dt = d.data;
                var dataById = this.getDataById(dt,this.id);
                this.banks.bank_name = dataById[0].bank_name;
                this.banks.account_name = dataById[0].account_name;
                this.banks.account_number = dataById[0].account_number;
            }
        });
    }

    getDataById(dt, id) {
        var obj = dt.filter(function(node) {
            return node.id==id;
        });
        return obj;   
    }

    private editBank(a,submit_type){
        if(this.editBankForm.valid){
        var param = {
            id : this.id,
            bank_name: a._value.bankName,
            account_name: a._value.accountName,
            account_number: a._value.accountNumber,
            images: ""
        }
        this.http.setToken(this.token);
        this.http.patch(apiDescriptor.url+'supplier/edit/banks',param).subscribe(result => {
            this.router.navigateByUrl('bank-list');
            this.popToast('success','Edit Bank','Bank information has been updated');
          },
          error => {
              console.log(error);
              var d = JSON.parse(error['_body']);
              this.popToast('error','Edit Bank','An error occured. ' + d.message);
              $('#save').prop('disabled', false);
          });
        }
        else{
            this.popToast('warning', 'Edit Banks', 'Please input all remaining field');
        }
    }

    ngOnDestroy() {
        // unsubscribe to ensure no memory leaks
        this.subscription.unsubscribe();
    }    

}
