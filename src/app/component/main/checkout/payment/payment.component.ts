import {
    Component,
    OnInit,
    ViewContainerRef,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '../../../../../services/http-client';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../../../services/auth';
import { FormBuilder } from '@angular/forms';
import { ToastsManager } from 'ng2-toastr';
import { PreviousRouteService } from '../../../../../services/getPreviousUrl';

declare var require:(any);
declare var $:(any);
declare var snap:(any);

@Component({
    selector: 'payment',
    template: require('./payment.component.html')
})
export class PaymentComponent implements OnInit {
    subscription: Subscription;
    drp: boolean = false;
    private user;
    private accessToken: string = undefined;
    orderSummary: any;
    token: string;
    urlRedirect: string;
    paymentMethod: string = undefined;


    constructor(private http: HttpClient,private au: AuthService,private router: Router, public toastr: ToastsManager,
        vcr: ViewContainerRef,
        public fb: FormBuilder, private previousRouteService: PreviousRouteService){
            this.subscription = this.au.auth().subscribe(message => {
            if (message){
                if (!message.error){
                    this.accessToken = message['access_token'];
                    this.user=message;
                    this.drp=true;
                }
            }
            else {
                this.drp=false;
                this.user = {
                    access_token: '',
                    email: undefined,
                    expired_date: '',
                    first_name: '',
                    full_name: '',
                    last_name: '',
                    provider: ''
                }
                this.accessToken = undefined;
                this.router.navigateByUrl('');
            }
        });
        this.toastr.setRootViewContainerRef(vcr);
    }


    ngOnInit(){
        this.orderSummary = JSON.parse(localStorage.getItem("orderSummary"));
        this.token = localStorage.getItem("token");
        this.urlRedirect = localStorage.getItem("urlRedirect");
        // if (this.orderSummary == undefined) {
        //     let url = this.previousRouteService.getPreviousUrl();
        //     this.router.navigate([url])
        // }
    }
    
    popToast(type:string,title:string,content:string) {
        if(type == 'success') {
            this.toastr.success(content, title);
        } else if(type == 'error') {
            this.toastr.error(content, title);
        } else if(type == 'info') {
            this.toastr.info(content, title);
        } else if(type == 'warning') {
            this.toastr.warning(content, title);
        }
    }

    ngOnDestroy() {
        this.subscription.unsubscribe();
        localStorage.removeItem('token');
        localStorage.removeItem('urlRedirect');
        localStorage.removeItem('orderSummary');
        localStorage.removeItem('Order');
    }

    choosePayment() {
        if (this.paymentMethod != undefined) {
            let method = this.paymentMethod;
            let data = JSON.parse(localStorage.getItem('Order'))
            if(method == 'midtrans') {
                data['payment_method'] = 'MIDTRANS';
                this.http.post(apiDescriptor.url+"users/order/save", data).subscribe(result => {
                    if(result.status == 200){
                        this.popToast("success", "Order Success", "Your order has been created, please confirm payment");
                        var d = JSON.parse(result['_body']);
                        this.token = d.data.token;
                        this.urlRedirect = d.data.redirect_url;
                        // snap.pay(d.data.token);
                        snap.pay(d.data.token)
                        // window.location.replace(this.urlRedirect);
                    } else {
                        if(d.data.error_message != undefined){
                            this.popToast("error", "Order cancelled", d.data.error_message[0]);
                        } else {
                            this.popToast("error", "Order cancelled", d.message);
                        }
                        setTimeout(() => {
                            this.router.navigate(['shopping-bag']);
                        }, 3000);    
                    }
                }, error => {
                    let d = JSON.parse(error['_body']);
                    if(d.data.error_message != undefined){
                        this.popToast("error", "Order cancelled", d.data.error_message[0]);
                    } else {
                        this.popToast("error", "Order cancelled", d.message);
                    }
                    setTimeout(() => {
                        this.router.navigate(['shopping-bag']);
                    }, 3000);
                });
            } else if(method == 'kredivo') {
                data['payment_method'] = 'KREDIVO';
                this.http.post(apiDescriptor.url+"users/order/save", data).subscribe(result => {
                    if(result.status == 200){
                        this.popToast("success", "Order Success", "Your order has been created, please confirm payment");
                        var d = JSON.parse(result['_body']);
                        this.urlRedirect = d.data.redirect_url;
                        window.location.replace(d.data.redirect_url);
                        let productTemp = JSON.parse(localStorage.getItem("Bag"));
                        productTemp = productTemp.filter(e => e['checked'] != true);
                        localStorage.setItem("Bag", JSON.stringify(productTemp));
                        localStorage.setItem("Bag_Expire", JSON.stringify(Date.now()+((24*60*60)*1000)))
                    } else {
                        if(d.data.error_message != undefined){
                            this.popToast("error", "Order cancelled", d.data.error_message[0]);
                        } else {
                            this.popToast("error", "Order cancelled", d.message);
                        }
                        setTimeout(() => {
                            this.router.navigate(['shopping-bag']);
                        }, 3000);    
                    }
                }, error => {
                    let d = JSON.parse(error['_body']);
                    if(d.data.error_message != undefined){
                        this.popToast("error", "Order cancelled", d.data.error_message[0]);
                    } else {
                        this.popToast("error", "Order cancelled", d.message);
                    }
                    setTimeout(() => {
                        this.router.navigate(['shopping-bag']);
                    }, 3000);
                });
            }
        } else {
            this.popToast("warning", "Checkout Payment", "Please select payment method first!")
        }
    }

    ngAfterViewInit() {
        var endDate = new Date();
        endDate.setDate(endDate.getDate() + 2);
        
        setInterval(function time(){
            var now = new Date().getTime();
            let t = endDate.getTime() - now;
            let days;
            let hours;
            let mins;
            let secs;
            if (t >= 0) {
                days = Math.floor(t / (1000 * 60 * 60 * 24));
                hours = Math.floor((t % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                mins = Math.floor((t % (1000 * 60 * 60)) / (1000 * 60));
                secs = Math.floor((t % (1000 * 60)) / 1000);
                $('#countdown #days').html(days +' day');
                $('#countdown #hour').html(hours +' h');
                $('#countdown #min').html(mins +' m');
                $('#countdown #sec').html(secs + ' s');
            }
          }, 1000);
    }
}
