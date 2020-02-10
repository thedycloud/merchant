import {
    Component,
    OnInit,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router,ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { ToasterContainerComponent, ToasterService} from 'angular2-toaster';

declare var require:(any);
declare var $:any;

@Component({
    selector: 'my-wallet',
    template: require('./list.view.html')
})
export class WalletListComponent implements OnInit {
    private toasterService: ToasterService;
    private content: any[];
    list: any[];
    sub: any;
    balance: any;
    currency: any;
    subscription: Subscription;
    token: string = '';
    user:Object = {
        merchant_access_token: '',
        merchant_email: undefined,
        merchant_expired_date: '',
        merchant_first_name: '',
        merchant_full_name: '',
        merchant_last_name: '',
        merchant_provider: ''
    };
    listType:string = 'all';
    searchText:string = '';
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

        this.get_user_balance();
    }

    popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }

    get_user_balance(){
        this.http.get(apiDescriptor.url+'merchants/mywallet').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.balance = d.data.balance;
                this.currency = d.data.currency;
            }
        });
    }

}
