import { Component, OnInit, OnDestroy } from '@angular/core';
import { /** defaultLang, */ apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router,ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
// import { FormControl, FormGroup,FormArray,FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { /** ToasterContainerComponent, */ ToasterService } from 'angular2-toaster';

declare var require:(any);
declare var $:any;

@Component({
    selector: 'joined-product-promotion',
    template: require('./joinedproduct.view.html')
})
export class JoinedPromotionComponent implements OnInit, OnDestroy {
    private toasterService: ToasterService;
    private promo_id: any;
    private promo: any = {};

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

    list_product: any[];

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
        this.sub = this.route.params.subscribe(params => {
            this.promo_id = params['id'];
            // console.log('edit_id',this.id);
        });


        this.get_joined_product();
        this.get_promo();

    }

    popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }

    get_joined_product(){
        // this.http.get(apiDescriptor.url+'merchants/my_promo?type='+type+'&limit='+limit+'&offset='+offset+'&query='+search).subscribe(result => {
        this.http.get(apiDescriptor.url+'merchants/cms/promo/' + this.promo_id + '/products?limit=1000&offset=0&query=').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.list_product = d.data;
                // console.log('Products : ', this.list_product);
            }
        });
    }

    get_promo(){
        this.http.get(apiDescriptor.url+'merchants/cms/promo/'+this.promo_id).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.promo = d.data;
                // console.log(this.promo);
            }
        });
    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

}
