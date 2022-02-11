import { Component, OnInit, OnDestroy, ViewContainerRef, OnChanges } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute, Params } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToasterContainerComponent, ToasterService } from 'angular2-toaster';
import { Angular2Csv } from 'angular2-csv/Angular2-csv';
import { Overlay } from 'angular2-modal';
import { Modal } from 'angular2-modal/plugins/bootstrap';


// New Component Import jsPDF
import jsPDF from 'jspdf';

declare var require: (any);
declare var $: any;

@Component({
    selector: 'update-inquiry',
    template: require('./update.view.html'),
    styles: [`
        li {cursor:pointer}
        li.current a {
          background: #188FFC;
    color: #ddd;
        }
      `]
})
export class UpdateInquiryComponent implements OnInit, OnDestroy {
    

    private toasterService: ToasterService;
    inquiryDataForm: FormGroup;
    private inquiry: any = {};
    sub: any;
    id: any;
    idDetailOrder: any;
    transactions_id: any;
    product_name: any;
    price: any;
    quantity: any;
    short_description: any;
    total: any;
    subscription: Subscription;
    token: string = '';
    user: Object = {
        merchant_access_token: '',
        merchant_email: undefined,
        merchant_expired_date: '',
        merchant_first_name: '',
        merchant_full_name: '',
        merchant_last_name: '',
        merchant_provider: ''
    };
    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService,
        private activatedRoute: ActivatedRoute,
        toasterService: ToasterService,
        overlay: Overlay, 
        vcRef: ViewContainerRef, 
        public modal: Modal
        ) {
            this.subscription = this.au.auth().subscribe(message => {
                if (message) {
                    if (!message.error) {
                        this.user = message;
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
                    };
                    this.router.navigateByUrl('login');
                }

            });
            this.toasterService = toasterService;
            overlay.defaultViewContainer = vcRef;
        }

    public ngOnInit() {
        this.au.checkCredential();

        this.sub = this.route.params.subscribe(params => {
            this.id = params['id'];
        });

        this.inquiryDataForm = new FormGroup({
            price: new FormControl('', [Validators.required]),
            quantity: new FormControl('',[Validators.required]),
        });

        this.get_list_data();
    }


    popToast(type: string, title: string, content: string) {
        this.toasterService.pop(type, title, content);
    }


    get_list_data() {
        this.http.get(apiDescriptor.url + 'supplier/inquiry_detail/' +this.id).subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body']);
                this.transactions_id = d.data[0].transactions_id
                this.idDetailOrder = d.data[0].id;
                console.log(this.idDetailOrder);
                this.product_name = d.data[0].product.name;
                this.inquiry.price = d.data[0].price;
                this.quantity = d.data[0].quantity;
                this.inquiry.quantity = d.data[0].quantity;
                this.inquiry.short_description = d.data[0].product.short_description;
                this.inquiry.min_price = d.data[0].product.min_price;
                this.inquiry.max_price = d.data[0].product.max_price;
            }
        });
    }

    private updateInquiry(a){
        console.log(a);
        if (this.inquiryDataForm.valid) {
            console.log("VALID");
          
                var param = {
                    id_detailorder: this.idDetailOrder,
                    price: a._value.price,
                    quantity: a._value.quantity
                }
                console.log('param',param);
        
                this.http.setToken(this.token);
                if(a._value.price < this.inquiry.min_price){
                    this.popToast("warning", "Inquiry", "Quotation Price can't be lower than min price");
                }
                else if(a._value.price > this.inquiry.max_price){
                    this.popToast("warning", "Inquiry", "Quotation Price can't be higher than max price");
                }
                else if(a._value.quantity == 0){
                    this.popToast("warning", "Inquiry", "Quotation Quantity can't be 0");
                }
                else {
                 this.http.post(apiDescriptor.url+'supplier/update_inquiry',param).subscribe(result => {
                    
                    $('#save-quotation').prop('disabled', true);
                    const url = 'detail-order/'+this.transactions_id;
                    this.router.navigateByUrl(url);
                    this.popToast('success','Inquiry','Inquiry has been added');
                },
                error => 
                {
                    console.log(error);
                    var d = JSON.parse(error['_body']);
                    this.popToast('error','Add product','An error occured. ' + d.message);
                    $('#save').prop('disabled', false);
                    $('#save-new').prop('disabled', false);
                    $('#save-duplicate').prop('disabled', false);
                });
            }
                    
                   
            }
            else {
                console.log("notvalid");
            }
  
    }


    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

}
