import {
    Component,
    OnInit,
    ViewContainerRef,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { ActivatedRoute, Router, Route } from '@angular/router';
import { HttpClient } from '../../../../../services/http-client';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../../../services/auth';
import { UserService } from '../user.service';
import { ToastsManager } from 'ng2-toastr';


declare var require:(any);
declare var $:(any);
declare var snap:(any);

@Component({
    selector: 'recent-order',
    template: require('./recent-order.view.html'),
    styleUrls: ['recent-order.component.css'],
})
export class RecentOrderComponent implements OnInit {
    unpaid: any = [];
    packing: any = [];
    shipping: any = [];
    delivered: any = [];
    cancelled: any = [];
    detailOrder: any;
    unpaidProducts: any;
    activeTab: any;
    user: any;
    tracking: any;
    dataReview: any;
    cart: any;

    constructor(private http: HttpClient, private au: AuthService, private aroute: ActivatedRoute, private route: Router, private User: UserService, public toastr: ToastsManager,
        vcr: ViewContainerRef) {
            this.toastr.setRootViewContainerRef(vcr);
        }

    ngOnInit(){
        this.aroute.queryParams.subscribe(param => {
            if(param['order_success'] == true) {
                let productTemp = JSON.parse(localStorage.getItem("Bag"));
                productTemp = productTemp.filter(e => e['checked'] != true);
                localStorage.setItem("Bag", JSON.stringify(productTemp));
                localStorage.setItem("Bag_Expire", JSON.stringify(Date.now()+((24*60*60)*1000)))
                this.cart = JSON.parse(localStorage.getItem('Bag'));
                if(this.cart != null){
                    if(this.cart.length > 0){
                        $('#cartCount').prop('hidden', false);
                        $('#cartCount').html(this.cart.length);
                    } else if(this.cart.length > 99){
                        $('#cartCount').prop('hidden', false);
                        $('#cartCount').html('99+');
                    } else {
                        $('#cartCount').prop('hidden', true);
                    }
                }
            }
            if(param['status'] != undefined) {
                this.setData(param['status']);
                this.activeTab = param['status'];
            } else {
                this.setData('unpaid');
                this.activeTab = 'unpaid';
            }
        })
        this.User.currentUser.subscribe(e => this.user = e);
    }

    changeTab(status) {
        this.route.navigate(['/profile/recent-order'], {
            queryParams: {
                status: status
            }
        })
    }

    payment(midtrans) {
        console.log(midtrans);
        snap.pay(midtrans.token, {
            onSuccess: function(result){
                // window.location.replace('http://localhost:3000/profile/recent-order?status=packing');
                window.location.replace('http://whizliz.stagingapps.net/profile/recent-order?status=packing');
            },
            onPending: function(result){
                // window.location.replace('http://localhost:3000/profile/recent-order?status=unpaid');
                window.location.replace('http://whizliz.stagingapps.net/profile/recent-order?status=unpaid');
            },
            onError: function(result){},
            onClose: function(){}
        })
    }

    setDetailOrder(order_number, status) {
        if (status == 'unpaid') {
            this.detailOrder = this.unpaid.filter(e => e.order_number == order_number);
        } else if(status == 'packing') {
            this.detailOrder = this.packing.filter(e => e.order_number == order_number);
            console.log(this.detailOrder);
        } else if(status == 'shipping') {
            this.detailOrder = this.shipping.filter(e => e.order_number == order_number);
            console.log(this.detailOrder);
        } else if(status == 'delivered') {
            this.detailOrder = this.delivered.filter(e => e.order_number == order_number);
            console.log(this.detailOrder);
        } else if(status == 'cancelled') {
            this.detailOrder = this.cancelled.filter(e => e.order_number == order_number);
            console.log(this.detailOrder);
        }
    }

    setDataReview(order_number) {
        let data = this.delivered.filter(e => e.order_number == order_number);
        this.dataReview = [];
        for (let i = 0; i < data[0]['items'].length; i++) {
            if (this.dataReview.length == 0) {
                this.dataReview.push(data[0]['items'][i]);
            } else {
                let index = this.dataReview.filter(e => e.product_id == data[0]['items'][i].product_id).length;
                if(index == 0) {
                    this.dataReview.push(data[0]['items'][i]);
                }
            }
        }
        this.setRating(this.dataReview);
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

    private receivedOrder(id, status){
        this.http.patch(apiDescriptor.url+'users/order/update/'+id,{}).subscribe(result2 => {
            if (result2.status == 200){
                this.setData(status);
                this.popToast('success',' Order Recieved','Order Received By Customer');
            }
        });
    }



    setData(status) {
        let type;
        if(status == 'unpaid') {
            type = 'new';
        } else if(status == 'packing') {
            type = 'paid';
        } else if(status == 'shipping') {
            type = 'packed';
        } else if(status == 'delivered') {
            type = 'delivered';
        } else if(status == 'cancelled') {
            type = 'cancel';
        }
        this.http.get(apiDescriptor.url+"users/order/lists?type="+type+"&offset=1&limit=0").subscribe(result => {
            if(result.status == 200){
                var d = JSON.parse(result['_body']);
                if(status == 'unpaid') {
                    this.unpaid = d.data;
                } else if(status == 'packing') {
                    let data = [];
                    for (let i = 0; i < d.data.length; i++) {
                        for (let j = 0; j < d.data[i]['sellers'].length; j++) {
                            if((d.data[i]['sellers'][j]['order_status']['processing'] == true) && (d.data[i]['sellers'][j]['order_status']['shipped'] == false) && (d.data[i]['sellers'][j]['order_status']['completed'] == false)){
                                data.push(d.data[i]['sellers'][j]);
                            }
                        }
                        data[i]['billing_address'] = d.data[i]['billing_address'];
                    }
                    this.packing = data;

                } else if(status == 'shipping') {
                    let data = [];
                    for (let i = 0; i < d.data.length; i++) {
                        for (let j = 0; j < d.data[i]['sellers'].length; j++) {
                            if((d.data[i]['sellers'][j]['order_status']['processing'] == true) && (d.data[i]['sellers'][j]['order_status']['shipped'] == true) && (d.data[i]['sellers'][j]['order_status']['completed'] == false)){
                                data.push(d.data[i]['sellers'][j]);
                            }
                        }
                        data[i]['billing_address'] = d.data[i]['billing_address'];
                    }
                    this.shipping = data;
                } else if(status == 'delivered') {
                    let data = [];
                    for (let i = 0; i < d.data.length; i++) {
                        for (let j = 0; j < d.data[i]['sellers'].length; j++) {
                            if((d.data[i]['sellers'][j]['order_status']['processing'] == true) && (d.data[i]['sellers'][j]['order_status']['shipped'] == true) && (d.data[i]['sellers'][j]['order_status']['completed'] == true)){
                                data.push(d.data[i]['sellers'][j]);
                            }
                        }
                        data[i]['billing_address'] = d.data[i]['billing_address'];
                    }
                    this.delivered = data;
                } else if(status == 'cancelled') {
                    let data = [];
                    for (let i = 0; i < d.data.length; i++) {
                        if(d.data[i]['status'] == 'EX') {
                            // for (let j = 0; j < d.data[i]['sellers'].length; j++) {
                                data.push(d.data[i]);
                            // }
                            // data[i]['billing_address'] = d.data[i]['billing_address'];
                        }
                    }
                    this.cancelled = data;
                }
            }
        }, error => {
        });
        console.log(this.unpaid)
        console.log(this.packing)
        console.log(this.shipping)
        console.log(this.delivered)
        console.log(this.cancelled)
    }

    ngAfterViewInit() {
        
    }

    setRating(dataReview) {
        $(function () {
            for (let i = 0; i < dataReview.length; i++) {                
                $(`#rate${dataReview[i].product_id}`).rateYo({
                    starWidth: "30px",
                    rating: 0,
                    fullStar: true,
                    ratedFill: "#FBD3C7"
                });
            }
        })
    }

    submitReview(id) {
        let comment = $(`#${id}`).val();
        let rate = $(`#rate${id}`).rateYo("rating");
        let data = {
            "title": comment,
            "comment": comment,
            "rating": rate,
            "product_id": id
        }
        if (data.rating < 1) {
            this.popToast("warning", "Review Product", "Atleast give 1 star for reviewing product");
        } else if (data.rating > 5) {
            this.popToast("warning", "Review Product", "5 stars is the maximal rating for reviewing product");
        } else {
            this.postReview(data, id);
        }
    }

    postReview(data, id) {
        this.http.post(apiDescriptor.url+'users/products/reviews', data).subscribe(result => {
            if(result.status == 200){
                this.popToast("success", "Review Product", "Your review has been submitted");
                $(`#${id}`).val('');
                $(`#rate${id}`).rateYo("rating", 0);
            } else {
                this.popToast("error", "Review Product", "There is something wrong...");
                $(`#${id}`).val('');
                $(`#rate${id}`).rateYo("rating", 0);
            }
        }, error => {
            var d = JSON.parse(error['_body']);
            this.popToast("error", "Review Product", d.message);
            $(`#${id}`).val('');
            $(`#rate${id}`).rateYo("rating", 0);
        })
    }
}
