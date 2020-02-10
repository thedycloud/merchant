import { Component, OnInit, OnDestroy } from '@angular/core';
import { defaultLang,apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { ToasterContainerComponent, ToasterService} from 'angular2-toaster';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Angular2Csv } from 'angular2-csv/Angular2-csv';

declare var require: (any);
declare var $: any;

@Component({
    selector: 'order-report',
    template: require('./rptorder.view.html')
})
export class RptOrderComponent implements OnInit, OnDestroy {
    public toasterService: ToasterService;
    public content: any[];

    public sDate: string;
    public eDate: string;
    public searchForm: FormGroup;
    public list_all: any[];
    public num_all: any = 0;
    public searchText:string = '';
    public subscription: Subscription;
    public token: string = '';

    public user: Object = {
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

        this.searchForm = new FormGroup({
          query: new FormControl('')
        });

        let limit: number = 500;
        let offset: number = 0;
        this.applyPeriod();

        this.get_list_data('all', limit, offset, this.searchText, this.sDate, this.eDate);
    }

    public resetAllList(){
        this.list_all = [];
    }

    public applyPeriod(){
        this.sDate = $('#sdate').val();
        this.eDate = $('#edate').val();
    }

    public searchList(a){
        this.resetAllList();

        let limit: number = 500;
        let offset: number = 0;
        this.applyPeriod();
        this.get_list_data('all', limit, offset, this.searchText, this.sDate, this.eDate);
    }

    public get_list_data(type, limit, offset, search, period, period2){
        search = '0024';
        // console.log('url', apiDescriptor.url + 'merchants/report/order?period=' + period + '&period2=' + period2 + '&limit=' + limit + '&offset=' + offset + '&query=' + search);
        this.http.get(apiDescriptor.url + 'merchants/report/order?period=' + period + '&period2=' + period2 + '&limit=' + limit + '&offset=' + offset + '&query=' + search).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                // console.log('data', d.data);
                if(type == 'all') {this.list_all = d.data;this.num_all = d.data.length}
            }
        });
    }

    public popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }

    public exportList(){
        let limit: number = 1000;
        let offset: number = 0;

        this.http.get(apiDescriptor.url + 'merchants/report/order?period=' + this.sDate + '&period2=' + this.eDate + '&limit=' + limit + '&offset=' + offset + '&query=' + this.searchText).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                console.log(d.data);
                var data = [{
                        order_number: "Order No",
                        seller_name: "Seller",
                        customer_name: "Customer",
                        payment_type: "Payment Type",
                        total: "Amount",
                        status: "Status"
                      }];

                for (var i = 0; i < d.data.length; i++) {
                    var temp = {
                        order_number: d.data[i].order_number,
                        seller_name: d.data[i].seller_name,
                        customer_name: d.data[i].customer_name,
                        payment_type: d.data[i].payment_type,
                        total: d.data[i].total,
                        status: d.data[i].status
                    };
                    data.push(temp);
                }


                // var xdata = d.data;
                // var rsdata = data.concat(xdata);
            }
            // var date = new Date();
            new Angular2Csv(data, 'order_report');
        });
    }

    ngAfterViewInit(){
        $("#sdate").datepicker({ 
            format: 'yyyy-mm-dd'
        });

        $('#edate').datepicker({
            format: 'yyyy-mm-dd'
        });

      }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

}
