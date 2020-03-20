import { Component, OnInit, OnDestroy } from '@angular/core';
import { defaultLang, apiDescriptor } from '../globals';
import { HttpClient } from '../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Subscription } from 'rxjs/Subscription';

declare var require: (any);

@Component({
  selector: 'faq-detail',
  template: require('./faqDetail.view.html'),
})

export class FaqDetailComponent implements OnInit, OnDestroy {
    public user: Object = {
         merchant_access_token: '',
         merchant_email: undefined,
         merchant_expired_date: '',
         merchant_first_name: '',
         merchant_full_name: '',
         merchant_last_name: '',
         merchant_provider: ''
     };
    private token: any;
    private faq: any;
    private name: string;
    private content: string;
    private subscription: Subscription;
    notif_list: any;
    notif_count: any;
    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService
        ) {
            this.subscription = this.au.auth().subscribe(message => {
                // console.log('newAuth HeaderMain2', message);
                if (message) {
                    if (!message.error) {
                        this.user = message;
                        this.token = message.merchant_access_token;
                        this.get_notification();
                    }

                } else {
                    console.log('masuk else');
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

            });
        }

    public ngOnInit() {
        this.au.checkCredential();
        var me = this;

        this.subscription = this.route.params.subscribe(params => {
           // console.log('routerParams', params);
           this.http.get(apiDescriptor.url + 'merchants/cms/faq/' + params['slug']).subscribe(result => {
                if (result.status === 200) {
                    var d = JSON.parse(result['_body']);
                    //me.content = d.data.content;
                    me.name = d.data.name;

                    if (d.data['content']) {
                        d.data['content2'] = this.deentitize(d.data['content']);
                    } else d.data['content2'] = '';
                    me.content = d.data['content2'];
                    console.log(d.data);
                }
            });
        });
    }
    private deentitize(str) {
        var ret = str.replace(/&gt;/g, '>');
        ret = ret.replace(/&lt;/g, '<');
        ret = ret.replace(/&quot;/g, '"');
        ret = ret.replace(/&apos;/g, "'");
        ret = ret.replace(/&amp;/g, '&');
        return ret;
    };

    public ngOnDestroy() {
        // prevent memory leak when component destroyed
        this.subscription.unsubscribe();
        // this.subscription.unsubscribe();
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

}
