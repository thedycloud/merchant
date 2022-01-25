import { Component, OnInit } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToasterContainerComponent, ToasterService } from 'angular2-toaster';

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
    public list_payment: any[];

    public toasterService: ToasterService;
    totalPayment: number;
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
        this.get_payment_list_all();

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
