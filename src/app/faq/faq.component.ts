import { Component, OnInit, OnDestroy } from '@angular/core';
import { defaultLang, apiDescriptor } from '../globals';
import { HttpClient } from '../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, Validators } from '@angular/forms';

declare var require:(any);

@Component({
  selector: 'faq',
  template: require('./faq.view.html'),
})

export class FaqComponent implements OnInit, OnDestroy {
    public query: any;
    public user: Object = {
         merchant_access_token: '',
         merchant_email: undefined,
         merchant_expired_date: '',
         merchant_first_name: '',
         merchant_full_name: '',
         merchant_last_name: '',
         merchant_provider: ''
     };

    public searchFaqForm: FormGroup;
    private token: any;
    private faq_list: any[];
    private faq_favourite: any[];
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

                }
                else {
                    // console.log('masuk else');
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
        }

    public ngOnInit() {
        this.au.checkCredential();
        this.searchFaqForm = new FormGroup({
          query: new FormControl('')
        });

        this.http.get(apiDescriptor.url+'merchants/cms/faq').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.faq_favourite = d.data.faq_favourite;
                this.faq_list = d.data.faq_list;
                // console.log(d.data);
            }
        });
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

    public searchFaq(a) {
        // console.log(a);
        if(a._value.query != ""){
            this.http.get(apiDescriptor.url+'merchants/cms/faq?search='+a._value.query).subscribe(result => {
                if (result.status == 200){
                    var d = JSON.parse(result['_body'])
                    this.faq_favourite = d.data.faq_favourite;
                    this.faq_list = d.data.faq_list;
                    // console.log(d.data);
                }
            });
        }else{
            this.http.get(apiDescriptor.url+'merchants/cms/faq').subscribe(result => {
                if (result.status == 200){
                    var d = JSON.parse(result['_body'])
                    this.faq_favourite = d.data.faq_favourite;
                    this.faq_list = d.data.faq_list;
                    // console.log(d.data);
                }
            });
        }
     }

    ngOnDestroy() {
        // prevent memory leak when component destroyed
        this.subscription.unsubscribe();
        // this.subscription.unsubscribe();
     }

}
