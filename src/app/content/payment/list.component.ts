import { Component, OnInit, ViewContainerRef } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToasterContainerComponent, ToasterService } from 'angular2-toaster';

import {CookieService} from 'angular2-cookie/core';


import { Overlay } from 'angular2-modal';
import { Modal } from 'angular2-modal/plugins/bootstrap';

declare var require:(any);
declare var $:any;

@Component({
    selector: 'payment-list', 
    template: require('./list.view.html')
})
export class PaymentListComponent implements OnInit {

    applyProductForm: FormGroup;
    sub: any;
    token: string = '';
    public sDate : string = '';
    public eDate : string = '';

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
    public unpaid_customer: any;
    public paid_hokeba: any;
    public unpaid_hokeba: any;
    public totalUnpaid: any;
    public unpaid: any;
    public paid: any;
    public saldo: any;
    public list_payment: any[];
    public requestWithdrawal: any;
    public countryStatus: any;

    public toasterService: ToasterService;
    totalPayment: number;
    constructor(
        private http: HttpClient, 
        private route: ActivatedRoute, 
        private router: Router, 
        private au: AuthService, 
        private cookieServices: CookieService,
        overlay: Overlay,
        vcRef: ViewContainerRef,
        public modal: Modal,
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
            overlay.defaultViewContainer = vcRef;
        }

    public ngOnInit() {

        this.au.checkCredential();
        var country = this.cookieServices.get('merchant_country_id');
        if(country == '100'){
            this.countryStatus = "local";
        }
        else{
            this.countryStatus = "international";
        }

        this.get_payment_list_all();
        this.get_payment_list_saldo();

    }

    public popToast(type: string, title: string, content: string) {
        this.toasterService.pop(type, title, content);
    }

    public applyPeriod(){
        this.sDate = $('#sdate').val();
        this.eDate = $('#edate').val();
    }

    public get_payment_list_all(){

        this.applyPeriod();
        this.http.get(apiDescriptor.url + 'supplier/dashboard/payment').subscribe(result => {
            if (result.status == 200){
                // console.log(apiDescriptor.url+'merchants/payment?period=' + this.eDate + '&period2=' this.eDate + '&limit=1000&offset=0');
                var d = JSON.parse(result['_body'])
                this.totalUnpaid = d.data.total_unpaid;
                this.unpaid = d.data.unpaid;
                this.paid = d.data.paid;
                this.list_payment = d.data.lists;
                
                // this.totalPayment = 0;
                // for (let i = 0; i < d.data.lists.length; i++) {
                //     this.totalPayment = this.totalPayment + d.data.lists[i].amount;
                // }
                console.log('payments', d.data);
            }
        });
    }

    public get_payment_list_saldo(){

        this.applyPeriod();
        this.http.get(apiDescriptor.url + 'supplier/get_saldo').subscribe(result => {
            if (result.status == 200){
                // console.log(apiDescriptor.url+'merchants/payment?period=' + this.eDate + '&period2=' this.eDate + '&limit=1000&offset=0');
                var d = JSON.parse(result['_body'])
                this.saldo = d.data.saldo;
                this.list_payment = d.data.lists;
                
                // this.totalPayment = 0;
                // for (let i = 0; i < d.data.lists.length; i++) {
                //     this.totalPayment = this.totalPayment + d.data.lists[i].amount;
                // }
                console.log('payments', d.data);
            }
        });
    }

    public get_payment_list(){

        this.applyPeriod();
        this.http.get(apiDescriptor.url + 'merchants/payment?period=' + this.sDate + '&period2=' + this.eDate + '&limit=1000&offset=0').subscribe(result => {
            if (result.status == 200){
                // console.log(apiDescriptor.url+'merchants/payment?period=' + this.eDate + '&period2=' this.eDate + '&limit=1000&offset=0');
                var d = JSON.parse(result['_body'])
                this.unpaid_hokeba = d.data.unpaid_hokeba;
                this.paid_hokeba = d.data.paid_hokeba;
                this.unpaid_customer = d.data.unpaid_customer;
                this.list_payment = d.data.lists;
                this.totalPayment = 0;
                for (let i = 0; i < d.data.lists.length; i++) {
                    this.totalPayment = this.totalPayment + d.data.lists[i].amount;
                }
                console.log('payments', d.data);
            }
        });
    }

    procWithdrawal(wdRequest){
        var param = {
            is_request: wdRequest
            }

        this.http.setToken(this.token);
                this.modal.confirm()
                    .title('Request Withdrawal')
                    .body('<br>Are you sure want to withdraw all your balance?')
                    .okBtn('Yes')
                    .cancelBtn('Cancel')
                    .okBtnClass('btn btn-success')
                    .cancelBtnClass('btn btn-warning')
                    .open()
                    .then( (resultPromise) => {
                        resultPromise.result.then( (result) => {
                            // console.log('ok');
                            // CALL DELETE FUNCTION
                            this.http.setToken(this.token);
                            this.http.post(apiDescriptor.url+'supplier/wd_request',param).subscribe(result => {
                                if (result.status == 200){
                                    this.popToast("success", "Withdraw Saldo", "Request withdrawal saldo has been sent")
                                } else {
                                    var d = JSON.parse(result['_body']);
                                    this.popToast("error", "Withdraw Saldo", d.message)
                                }
                            }, error => {
                                var d = JSON.parse(error['_body']);
                                this.popToast("error", "Delete Product", d.message)
                            });
                        },
                        () => {
                            // console.log('cancel');
                          // - SAVE TEMP
                        });
                    });

            
    }

    setDiscountValid(){
        var start = new Date();
        $('#sdate').datepicker({
            format: 'yyyy-mm-dd'
        // update "toDate" defaults whenever "fromDate" changes
        }).on('changeDate', function(){
            // set the "toDate" start to not be later than "fromDate" ends:
            $('#edate').datepicker('setStartDate', new Date($(this).val()));
        });

        
        $('#edate').datepicker({
            startDate : start,
            format: 'yyyy-mm-dd'
        // update "fromDate" defaults whenever "toDate" changes
        });

    }

    ngAfterViewInit(){
        this.setDiscountValid();
      }
}
