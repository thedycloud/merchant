import { Component, OnInit, OnDestroy } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';

declare var require: (any);
declare var $: any;

@Component({
    selector: 'term-and-condition',
    template: require('./tnc.view.html')
})
export class TncComponent implements OnInit, OnDestroy {
    private content: any;
    private user: Object = {
        merchant_access_token: '',
        merchant_email: undefined,
        merchant_expired_date: '',
        merchant_first_name: '',
        merchant_full_name: '',
        merchant_last_name: '',
        merchant_provider: ''
    };
    private token: any;
    private subscription: Subscription;
    private sub: any;

    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService) {
            this.subscription = this.au.auth().subscribe(message => {
                if (message) {
                    if (!message.error) {
                        this.user = message;
                        this.token = message.merchant_access_token;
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

            });
        }

    public ngOnInit() {
        this.au.checkCredential();
    }

    public ngOnDestroy() {
        // prevent memory leak when component destroyed
        this.sub.unsubscribe();
        // this.subscription.unsubscribe();
     }

}
