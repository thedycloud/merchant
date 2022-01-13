import {
    Component,
    OnInit,
    OnDestroy
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router,ActivatedRoute, NavigationEnd } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';

declare var require:(any);

@Component({
    selector: 'left-content',
    template: require('./leftContent.view.html')
})
export class LeftContentComponent implements OnInit, OnDestroy {
    private content: any[];
    private logo: any;
    private balance: any;
    private currency: any;
    private trx_num: any;

    sub: any;
    subscription: Subscription;
     user:Object = {
         merchant_id: '',
         merchant_access_token: '',
         merchant_email: undefined,
         merchant_expired_date: '',
         merchant_first_name: '',
         merchant_full_name: '',
         merchant_name: '',
         merchant_last_name: '',
         merchant_provider: ''
     };
    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService) {
            this.subscription = this.au.auth().subscribe(message => {
                // console.log('newAuth HeaderMain2',message);
                if (message){
                    if (!message.error){
                        this.user=message;
                        //this.drp=true;
                        // console.log('user',message);
                    }

                }
                else {
                    // console.log('masuk else')
                    this.user = {
                        merchant_id: '',
                        merchant_access_token: '',
                        merchant_email: undefined,
                        merchant_expired_date: '',
                        merchant_first_name: '',
                        merchant_full_name: '',
                        merchant_name: '',
                        merchant_last_name: '',
                        merchant_provider: ''
                    }
                    this.router.navigateByUrl('login');
                }

            });
        }

    public ngOnInit() {
        this.au.checkCredential();
        this.router.events.subscribe((evt) => {
            if (!(evt instanceof NavigationEnd)) {
                return;
            }
            window.scrollTo(0, 0)
        });
        this.get_profile();
        this.get_user_balance();
        this.get_trx_num();
    }

    public get_user_balance(){
        this.http.get(apiDescriptor.url+'merchants/mywallet').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.balance = d.data.balance;
                this.currency = d.data.currency;
            }
        });
    }

    public get_trx_num() {
        this.http.get(apiDescriptor.url + 'merchants/order/lists?type=all&limit=1&offset=0').subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body']);
                // console.log('trx_num',d.data);
                this.trx_num = d.meta.total;
            }
        });
    }

    public get_profile() {
        this.http.get(apiDescriptor.url + 'merchants/session/profile').subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body'])
                // console.log('profile',d.data);
                this.logo = "assets/img/shop_icon.png";
            }
        });
    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }    

}
