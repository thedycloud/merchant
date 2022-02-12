import {
    Component,
    OnInit,
    OnDestroy, ViewContainerRef
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router,ActivatedRoute, NavigationEnd } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { Overlay } from 'angular2-modal';
import { Modal } from 'angular2-modal/plugins/bootstrap';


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
    countryStatus: any;
    documentStatus: any;
    subscription: Subscription;
    countryId: any;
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
        private overlay: Overlay,
        vcRef: ViewContainerRef,
        public modal: Modal,
        private au: AuthService) {
            this.subscription = this.au.auth().subscribe(message => {
                // console.log('newAuth HeaderMain2',message);
                if (message){
                    if (!message.error){
                        this.user=message;
                        console.log("user",this.user);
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
            
            overlay.defaultViewContainer = vcRef;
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
    public checkDocuments(){
        
        this.http.get(apiDescriptor.url + 'merchants/session/profile').subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body'])
                // console.log('profile',d.data);
                this.countryStatus = d.data.country_id;
                console.log(this.countryStatus)
                if(this.countryStatus == 100){
                    if(d.data.ktp_doc_url && d.data.npwp_doc_url && d.data.nib_doc_url && d.data.siup_doc_url){
                        this.documentStatus = "Doc complete";
                    }
                    else{
                        this.documentStatus = "Doc not complete";
                    }
                }
                else{
                    if(d.data.ktp_doc_url && d.data.company_profile_doc_url && d.data.siup_doc_url  && d.data.halal_mui_doc_url && d.data.halal_statement_doc_url ){
                        this.documentStatus = "Doc complete";
                    }
                    else{
                        this.documentStatus = "Doc not complete";
                    }
                }

                if(this.documentStatus == "Doc complete"){
                    console.log("Docs completed");
                    this.router.isActive('add-product', true);
                    this.router.navigateByUrl('add-product');
                }
                else{
                    console.log("complete docs first before add!");
                    this.popModalDocNotCompleted();
                }
                console.log("Doc status:", this.documentStatus);
                this.logo = "assets/img/shop_icon.png";
            }
        });
    }

    public get_profile() {
        this.http.get(apiDescriptor.url + 'merchants/session/profile').subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body'])
                this.countryId = d.data.country_id;
                console.log("countryID", this.countryId);
                // console.log('profile',d.data);
                this.logo = "assets/img/shop_icon.png";
            }
        });
    }
    popModalDocNotCompleted(){
        this.modal.confirm()
                    .title('Documents not complete')
                    .body('<br>Your document still not completed yet, want to go to edit document?')
                    .okBtn('Yes')
                    .cancelBtn('Cancel')
                    .okBtnClass('btn btn-success')
                    .cancelBtnClass('btn btn-warning')
                    .open()
                    .then( (resultPromise) => {
                        resultPromise.result.then( (result) => {
                            // console.log('ok');
                    this.router.navigateByUrl('add-documents')
                        },
                        () => {
                            // console.log('cancel');
                          // - SAVE TEMP
                        });
                    });
    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }    

}
