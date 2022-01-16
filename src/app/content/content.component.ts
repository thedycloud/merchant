import {
    Component,
    OnInit,
    OnDestroy
} from '@angular/core';
import { defaultLang, apiDescriptor } from '../globals';
import { HttpClient } from '../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Subscription } from 'rxjs/Subscription';

declare var require: (any);

@Component({
    selector: 'c',
    template: require('./content.view.html')
})
export class ContentComponent implements OnInit, OnDestroy {

    public sub: any;
    public subscription: Subscription;
    public user: Object = {
         merchant_access_token: '',
         merchant_email: undefined,
         merchant_expired_date: '',
         merchant_first_name: '',
         merchant_full_name: '',
         merchant_last_name: '',
         merchant_name: '',
         merchant_provider: ''
     };
    private content: any[];
    private notif_list: any[];
    private notif_count: any;
    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService) {
            this.subscription = this.au.auth().subscribe(message => {
                if (message) {
                    if (!message.error) {
                        // console.log(message);
                        this.user = message;
                        this.get_notification();
                    }

                } else {
                    this.user = {
                        merchant_access_token: '',
                        merchant_email: undefined,
                        merchant_expired_date: '',
                        merchant_first_name: '',
                        merchant_full_name: '',
                        merchant_last_name: '',
                        merchant_provider: ''
                    };
                    this.router.navigateByUrl('login');
                }
                // console.log("msg",message);

            });
        }

    public ngOnInit() {
        this.au.checkCredential();
    }
    logout() {
        this.au.logout();
        this.router.navigateByUrl('login');
    }
    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }
    get_notification() {
        this.http.get(apiDescriptor.url + 'merchants/notification?limit=200&offset=0')
            .subscribe(result => {
            if (result.status === 200) {
                let d = JSON.parse(result['_body']);
                this.notif_list = d.data;
                this.notif_count = d.data.length;
                // console.log('notif', d.data);
            }
        });
    }

    public notifClick(m) {
        this.http.del(apiDescriptor.url + 'merchants/notification/' + m.id).subscribe(result => {
            console.log(result);
            if (result.status === 200) {
                this.get_notification();
                if (m.title === 'New Order') {
                    this.router.navigateByUrl('order-list?t=new');
                }
                // var d = JSON.parse(result['_body'])
            }
        });
    }

}
