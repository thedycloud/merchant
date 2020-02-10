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
import { ToastsManager } from 'ng2-toastr';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { emailPattern, usernamePatter, namePattern, phonePattern } from '../../../../helpers/regex';


declare var require:(any);
declare var $:any;

@Component({
    selector: 'billing-shipping',
    template: require('./billing-shipping.component.html')
})
export class BillingShippingComponent implements OnInit {
    subscription: Subscription;
    drp: boolean = false;
    private user;
    // private myAddress;
    private accessToken: string = undefined;
    cart: any[] = [];
    orderHistory: any[] = [];
    subtotal: number;
    private myAddress: any[] = [];
    public addNewAddress: FormGroup;
    primary: boolean = false;
    buttonAddress: boolean;
    id: number;
    public regionsAll: any[];
    public provinces: any[];
    public cities: any[];
    public villageAll: any[];
    selectedAddress: {} = {};
    listSeller: any[];
    listServiceCourier: any[] = [];
    weightTotal: any[] = [];
    serviceCourier: any[] = [];
    shippingCost: any[] = [];
    totalShippingCost: any = 0;
    voucher: any = "";
    voucherList: any[] = [];
    voucherListShow: any[] = [];
    discountAmount: any = 0;
    shippingDiscount: any = 0;


    constructor(private http: HttpClient,private au: AuthService,private router: Router, public toastr: ToastsManager,
        vcr: ViewContainerRef,
        public fb: FormBuilder){
            this.subscription = this.au.auth().subscribe(message => {
            if (message){
                if (!message.error){
                    this.accessToken = message['access_token'];
                    this.user=message;
                    this.drp=true;
                    this.setData();
                    this.setAddress();
                    this.setDataProduct();
                    this.setRegion();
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

        let product = JSON.parse(localStorage.getItem('Bag'));
        let checkProduct = product.filter(e => e['checked']==true)
        if(checkProduct.length == 0) {
            this.router.navigateByUrl('shopping-bag');
        }

        this.addNewAddress = this.fb.group({
            type: [1],
            name: [null, Validators.compose([Validators.required, Validators.pattern(namePattern)])],
            address: [null],
            phone: [null, Validators.compose([Validators.required, Validators.pattern(phonePattern), Validators.minLength(10), Validators.maxLength(12)])],
            postal_code: [null, Validators.compose([Validators.maxLength(5), Validators.minLength(5)])],
            is_primary: [true],
            regions : [null, Validators.compose([Validators.required])],
            districts : [null, Validators.compose([Validators.required])],
            city : [null, Validators.compose([Validators.required])],
            // villages : [null, Validators.compose([Validators.required])],
            
        })
        this.toastr.setRootViewContainerRef(vcr);

    }

    deleteVoucher(code) {
        console.log(this.voucherListShow.length);
        this.voucherListShow = this.voucherListShow.filter(e => e.voucher_code != code);
        if(this.voucherListShow.length > 0) {
            for (let i = 0; i < this.voucherListShow.length; i++) {
                this.countVoucher([this.voucherListShow[i]]);
            }
        }
        this.discountAmount = 0;
        this.voucherListShow = [];
        this.shippingDiscount = 0;
    }

    applyVoucher() {
        if(this.shippingCost.length != this.listSeller.length) {
            this.popToast("warning", "Warning", "Please choose shipping method first!");
        } else {
            if(this.voucher != "") {
                this.countVoucher([{"voucher_code": this.voucher}]);
            } else {
                this.popToast("warning", "Warning", "Enter voucher code first!");
            }
        }
    }

    countVoucher(list) {
        $('#voucher').val('');
        this.voucher = "";
        let data = {
            "sellers": [],
            "vouchers": list
        }

        for (let i = 0; i < this.listSeller.length; i++) {
            let seller = {
                "merchant_id": this.listSeller[i]['id'],
                "vendor_id": null,
                "shipping_price": 10000,
                "courier_service_id": 1,
                "items": []
            }
            for (let l = 0; l < this.shippingCost.length; l++) {
                if(this.shippingCost[l]['code'] == this.listSeller[i]['code']) {
                    seller.shipping_price = parseInt(this.shippingCost[l]['value']);
                    seller.courier_service_id = parseInt(this.shippingCost[l]['courier_service_id']);
                }    
            }
            for (let j = 0; j < this.orderHistory.length; j++) {
                if(this.listSeller[i]['code'] == this.orderHistory[j].seller.code) {
                    let item = {
                        "product_id": this.orderHistory[j]['id'],
                        "quantity": this.orderHistory[j]['qty']
                    }
                    let checkProduct = seller.items.filter(e => e.product_id == this.orderHistory[j].id).length;
                    if(checkProduct == 0) {
                        seller.items.push(item)
                    } else {
                        for (let k = 0; k < seller.items.length; k++) {
                            if(seller.items[k].product_id == this.orderHistory[j].id) {
                                seller.items[k]['quantity'] = seller.items[k]['quantity'] +this.orderHistory[j]['qty'];
                            }
                        }
                    }
                }
            }
            data['sellers'].push(seller);
        }

        // console.log(data);
        this.http.post(apiDescriptor.url+"users/order/calculate_voucher", data).subscribe(result => {
            if(result.status == 200) {
                let d = JSON.parse(result['_body']);
                if(d.data.length > 0) {
                    for (let m = 0; m < d.data.length; m++) {
                        if(d.data[m].message == "FREE DELIVERY") {
                            if(d.data[m].voucher_amount > 0) {
                                if(this.voucherListShow.filter(e => e.voucher_code == d.data[m].voucher_code).length == 0) {
                                    this.shippingDiscount = this.shippingDiscount + d.data[m].voucher_amount;
                                }
                                console.log(this.voucherListShow.filter(e => e.voucher_type == d.data[m].message).length)
                                if(this.voucherListShow.filter(e => e.voucher_type == d.data[m].message).length == 0) {
                                    this.voucherListShow = this.voucherListShow.filter(e => e.voucher_code != d.data[m].voucher_code);
                                    this.voucherListShow.push({"voucher_code": d.data[m].voucher_code, "voucher_type": d.data[m].message, "voucher_amount": d.data[m].voucher_amount})
                                } else {
                                    this.popToast("error", "Voucher not applied", d.data[m].voucher_code+" cannot applied because another Free delivery voucher already applied");    
                                }
                            } else {
                                this.popToast("error", "Voucher not applied", d.data[m].voucher_code+" cannot applied");
                            }
                        } else if(d.data[m].message == "DISCOUNT") {
                            if(d.data[m].voucher_amount > 0) {
                                if(this.voucherListShow.filter(e => e.voucher_code == d.data[m].voucher_code).length == 0) {
                                    this.discountAmount = this.discountAmount + d.data[m].voucher_amount;
                                }
                                console.log(this.voucherListShow.filter(e => e.voucher_code != d.data[m].voucher_code).length)
                                this.voucherListShow = this.voucherListShow.filter(e => e.voucher_code != d.data[m].voucher_code);
                                this.voucherListShow.push({"voucher_code": d.data[m].voucher_code, "voucher_type": d.data[m].message, "voucher_amount": d.data[m].voucher_amount})
                            } else {
                                this.popToast("error", "Voucher not applied", d.data[m].voucher_code+" cannot applied");
                            }
                        } else {
                            this.popToast("error", d.data[m].message, d.data[m].voucher_code+" not found");
                            this.voucherList = this.voucherList.filter(e => e.voucher_code != d.data[m].voucher_code);
                        }
                    }
                } else {
                    this.voucherListShow = [];
                    this.discountAmount = 0;
                    this.shippingDiscount = 0;
                }
            }
        }, error => {
            this.popToast("error", "Error", "There is something went wrong");
        })

    }

    changeSelectedAddress(e) {
        for (let i = 0; i < this.myAddress.length; i++) {
            if(this.myAddress[i].id == e.target.value) {
                this.selectedAddress = this.myAddress[i];
                this.discountAmount = 0;
                this.voucherListShow = [];
                this.shippingDiscount = 0;
            }
            for (let i = 0; i < this.listSeller.length; i++) {
                $(`#shippingList-${this.listSeller[i]['code']}`).prop('selectedIndex', 0);
            }
            this.serviceCourier = [];
            this.shippingCost = [];
            this.totalShippingCost  = 0;
            // console.log("address", this.selectedAddress)
        }
    }

    changeCourier(e, seller_code, seller_district_id) {
        let split = e.target.value.split(",")
        for (let i = 0; i < this.weightTotal.length; i++) {
            if(this.weightTotal[i].code == seller_code) {
                let data = {
                    "origin":seller_district_id,
                    "destination":this.selectedAddress['city_id'].toString(),
                    "weight":this.weightTotal[i].total_weight,
                    "courier":split[1]
                }
                this.http.post(apiDescriptor.url+'users/order/calculate_shipping_rongkir',data).subscribe(result2 => {
                    var d = JSON.parse(result2['_body']);
                    if (result2.status == 200){

                        if(d.data != null){
                            if(d.data[0].costs.length != 0){
                                this.discountAmount = 0;
                                this.voucherListShow = [];
                                this.shippingDiscount = 0;
                                let checkSeller = this.serviceCourier.filter(e => e.code == seller_code).length;
                                let data = {"code": seller_code, "name": split[0], "courier_code": d.data[0].code.toLowerCase(), "services": d.data[0].costs}
                                if(this.serviceCourier == []) {
                                    this.serviceCourier.push(data)
                                } else {
                                    if(checkSeller == 0) {
                                        this.serviceCourier.push(data);
                                    } else {
                                        this.serviceCourier = this.serviceCourier.filter(e => e.code != seller_code);
                                        this.serviceCourier.push(data);
                                        this.shippingCost = this.shippingCost.filter(e => e.code != seller_code);
                                        this.calculateShipping();
                                    }
                                }
                                console.log('List Courier', this.serviceCourier);
                            } else {
                                this.discountAmount = 0;
                                this.voucherListShow = [];
                                this.shippingDiscount = 0;
                                this.popToast("error", "Warning", "Courier is not Available in this area!");
                                let checkSeller = this.serviceCourier.filter(e => e.code == seller_code).length;
                                let data = {"code": seller_code, "name": split[0], "courier_code": d.data[0].code.toLowerCase(), "services": d.data[0].costs}
                                if(this.serviceCourier == []) {
                                    this.serviceCourier.push(data)
                                } else {
                                    if(checkSeller == 0) {
                                        this.serviceCourier.push(data);
                                    } else {
                                        this.serviceCourier = this.serviceCourier.filter(e => e.code != seller_code);
                                        this.serviceCourier.push(data);
                                        this.shippingCost = this.shippingCost.filter(e => e.code != seller_code);
                                        this.calculateShipping();
                                    }
                                }                                
                                console.log('List Courier', this.serviceCourier);
                            }
                        }else {
                            this.popToast("error", "Warning", "Courier is not Available in this area!");
                            this.serviceCourier = this.serviceCourier.filter(e => e.code != seller_code);
                            this.shippingCost = this.shippingCost.filter(e => e.code != seller_code);
                            this.calculateShipping();
                        }
                    } 
                }, error2 => {
                    var d = JSON.parse(error2['_body']);
                    console.log(d.message)
                });
            }
        }
    }

    changeServiceCourier(e) {
        let split = e.target.value.split(",");
        let checkSeller = this.serviceCourier.filter(e => e.code == split[0]).length;
        let data = {"code": split[0], "value": split[1], "courier": split[2], "courier_code": split[3], "service": split[4], "service_code": split[5], "etd": split[6]}
        if(this.shippingCost == []) {
            this.shippingCost.push(data);
            this.calculateShipping();
        } else {
            if(checkSeller == 0) {
                this.shippingCost.push(data)
                this.calculateShipping();
            } else {
                let oldValue = 0;
                let checkOldData = this.shippingCost.filter(e => e.code == split[0]);
                if(checkOldData.length > 0) {
                    oldValue = parseInt(checkOldData[0].value);
                }
                this.shippingCost = this.shippingCost.filter(e => e.code != split[0]);
                this.shippingCost.push(data);
                this.calculateShipping();
            }
            if(this.voucherListShow.length > 0) {
                for (let i = 0; i < this.voucherListShow.length; i++) {
                    this.countVoucher([this.voucherListShow[i]]);
                }
                this.discountAmount = 0;
                this.voucherListShow = [];
                this.shippingDiscount = 0;
            }
        }
    }

    calculateShipping() {
        this.totalShippingCost = 0;
        for (let i = 0; i < this.shippingCost.length; i++) {
            this.totalShippingCost = this.totalShippingCost + parseInt(this.shippingCost[i].value);
            // console.log("total shipping cost", this.totalShippingCost)
        }
    }

    ngOnInit(){
        	// Modal
			$('#myAddress').change(function()
			{
    		if (this.value == 'new'){
            $('#AddNewAddress').modal('show');
            $('#province').attr("disabled", true);
            // $('#city').attr("disabled", true);
            // $('#village').attr("disabled", true);
            $('#AddNewAddress').modal('show');
            $('#modalTitle').text('Add New Address');
            $('#buttonModalAddress').text('Add Address');
            this.buttonAddress = true;     
                
            }
    		
            });
            
            
    }

    ngOnDestroy() {
        this.subscription.unsubscribe();
    }
    

    private setRegion(){
        this.http.get(apiDescriptor.url+'users/cms/state/region').subscribe(result=>{
            if(result.status == 200){
                var d = JSON.parse(result['_body']);
                this.regionsAll = d.data;
            }
        });
    }

    private setData(){
        this.http.get(apiDescriptor.url+'users/profile/myaccount').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.user = d.data;
                // console.log(this.user); 
            }
        });   
    }

    private setAddress(){
        this.http.get(apiDescriptor.url+'users/profile/address/1').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.myAddress = d.data;
                if(d.data.length > 0) {
                    for (let i = 0; i < d.data.length; i++) {
                        if (d.data[i].is_primary == true) {
                            this.selectedAddress = d.data[i];
                        }
                        // console.log("address", this.selectedAddress); 
                    }
                } else {
                    $('#AddNewAddress').modal('show');
                    this.selectedAddress = undefined;
                }
            }
        });
    }

    setDataProduct(){

        this.cart = JSON.parse(localStorage.getItem('Bag'));
        this.listSeller = [];
        this.weightTotal = [];

        for (let i = 0; i < this.cart.length; i++) {
            if(this.cart[i]['checked']==true){
                this.orderHistory.push(this.cart[i]);
                let tempPrice = 0;
                let tempWeight = 0;

                let checkSeller = this.listSeller.filter(e => e.code == this.cart[i].seller.code).length;
                if(this.listSeller == []) {
                    this.listSeller = this.cart[i].seller;
                } else {
                    if(checkSeller == 0) {
                        this.listSeller.push(this.cart[i].seller);
                    };
                }

                let checkWieght = this.weightTotal.filter(e => e.code == this.cart[i].seller.code).length;
                    if(this.weightTotal == []) {
                        let weightWithSeller = [{"code": this.cart[i]['seller'].code, "total_weight": (this.cart[i]['weight'] * this.cart[i]['qty'])}];
                        this.weightTotal = weightWithSeller;
                    } else {
                        if(checkWieght == 0) {
                            let weightWithSeller = {"code": this.cart[i]['seller'].code, "total_weight": (this.cart[i]['weight'] * this.cart[i]['qty'])};
                            this.weightTotal.push(weightWithSeller);
                        }  else {
                            for (let j = 0; j < this.weightTotal.length; j++) {
                                if(this.cart[i]['seller'].code == this.weightTotal[j].code) {
                                    this.weightTotal[j].total_weight = this.weightTotal[j].total_weight + (this.cart[i]['weight'] * this.cart[i]['qty']); 
                                }
                            }
                        }
                    }
                    // console.log("weight", this.weightTotal);

            for (let i = 0; i < this.orderHistory.length; i++) {
                this.http.get(apiDescriptor.url+"users/products/"+this.orderHistory[i]['id']).subscribe(result =>{
                    if (result.status == 200){
                        var d = JSON.parse(result['_body']);
                        var masterProduct = d.data;
                        // console.log(masterProduct);
                        // console.log(masterProduct['product_detail_variance'].find(x => x.id == this.cart[i]['product_detail']['id']));
                        this.cart[i]['product_detail'] = masterProduct['product_detail_variance'].find(x => x.id == this.orderHistory[i]['product_detail']['id']);
                    }
                });
                if(this.orderHistory[i]['checked'] === true){
                    tempPrice = tempPrice + this.orderHistory[i]['price_display'] * this.orderHistory[i]['qty'];
                    this.subtotal = tempPrice;

                    // tempWeight = tempWeight + (this.orderHistory[i]['weight'] * this.orderHistory[i]['qty']);
                    // this.weightTotal = tempWeight;
                } else{
                    // this.weightTotal = tempWeight;
                    this.subtotal = tempPrice;
                }
            }
            }
        }
        // let tempPrice = 0;
        // for (let i = 0; i < this.cart.length; i++) {
        //     tempPrice = tempPrice + this.cart[i]['price_display'] * this.cart[i]['qty']; 
        // }
        // this.subtotal = tempPrice;
        // console.log(this.orderHistory);

        
}

    payment(){
        console.log(this.shippingCost)
        $('#voucher').val('');
        this.voucher = "";

        if(this.shippingCost.length != this.listSeller.length) {
            this.popToast("warning", "Warning", "Please choose shipping method first!");
        } else {
            let data = {
                "shipping_address": this.selectedAddress['id'],
                "billing_address": this.selectedAddress['id'],
                "payment_method": "MIDTRANS",
                "sellers": [],
                "vouchers": this.voucherListShow
            }

            for (let i = 0; i < this.listSeller.length; i++) {
                let seller = {
                    "merchant_id": this.listSeller[i]['id'],
                    "vendor_id": null,
                    "items": [],
                    "courier": {
                        "value": 0,
                        "etd": "",
                        "courier":"",
                        "courier_code":"",
                        "service":"",
                        "service_code":""
                    }
                }
                for (let l = 0; l < this.shippingCost.length; l++) {
                    if(this.shippingCost[l]['code'] == this.listSeller[i]['code']) {
                        seller.courier.value = parseInt(this.shippingCost[l]['value']);
                        seller.courier.etd = this.shippingCost[l]['etd'];
                        seller.courier.courier = this.shippingCost[l]['courier'];
                        seller.courier.courier_code = this.shippingCost[l]['courier_code'];
                        seller.courier.service = this.shippingCost[l]['service'];
                        seller.courier.service_code = this.shippingCost[l]['service_code'];
                    }    
                }
                for (let j = 0; j < this.orderHistory.length; j++) {
                    if(this.listSeller[i]['code'] == this.orderHistory[j].seller.code) {
                        let item = {
                            "product_id": this.orderHistory[j]['id'],
                            "product_variant_id": this.orderHistory[j]['product_detail']['id'],
                            "quantity": this.orderHistory[j]['qty']
                        }
                        // let checkProduct = seller.items.filter(e => e.product_id == this.cart[j].id).length;
                        // if(checkProduct == 0) {
                            seller.items.push(item)
                        // }
                    }
                }
                data['sellers'].push(seller);
            }
            console.log(data);
            localStorage.setItem('Order', JSON.stringify(data));
            localStorage.setItem("orderSummary", JSON.stringify({"subtotal": this.subtotal, "discount": this.discountAmount, "shipping": this.totalShippingCost, "shippingDiscount": this.shippingDiscount, "voucher": this.voucherListShow}));
            this.router.navigate(['/checkout/payment']);
            // this.http.post(apiDescriptor.url+"users/order/save", data).subscribe(result => {
            //     if(result.status == 200){
            //         this.popToast("success", "Order Success", "Your order has been created, please confirm payment");
            //         var d = JSON.parse(result['_body']);
            //         localStorage.setItem("token", d.data.token)
            //         localStorage.setItem("urlRedirect", d.data.redirect_url)
            //         localStorage.setItem("Order", JSON.stringify(data));
            //         // let productTemp = JSON.parse(localStorage.getItem("Bag"));
            //         // productTemp = productTemp.filter(e => e['checked'] != true);
            //         // localStorage.setItem("Bag", JSON.stringify(productTemp));
            //         // localStorage.setItem("Bag_Expire", JSON.stringify(Date.now()+((24*60*60)*1000)))
            //     } else {
            //         if(d.data.error_message != undefined){
            //             this.popToast("error", "Order cancelled", d.data.error_message[0]);
            //         } else {
            //             this.popToast("error", "Order cancelled", d.message);
            //         }
            //         setTimeout(() => {
            //             this.router.navigate(['shopping-bag']);
            //         }, 3000);    
            //     }
            // }, error => {
            //     let d = JSON.parse(error['_body']);
            //     if(d.data.error_message != undefined){
            //         this.popToast("error", "Order cancelled", d.data.error_message[0]);
            //     } else {
            //         this.popToast("error", "Order cancelled", d.message);
            //     }
            //     setTimeout(() => {
            //         this.router.navigate(['shopping-bag']);
            //     }, 3000);
            // });
            
        }
    }


    changePrimary(){
        this.primary = !this.primary;
    }

    resetRegion(){
        $('#city').attr("disabled", true);
        // $('#village').attr("disabled", true);
        this.addNewAddress.controls['districts'].setValue(null);
        this.addNewAddress.controls['city'].setValue(null);
        // this.addNewAddress.controls['villages'].setValue(null);
        this.changeRegion();
    }

    resetProvince(){
        // $('#village').attr("disabled", true);
        this.addNewAddress.controls['city'].setValue(null);
        // this.addNewAddress.controls['villages'].setValue(null);
        this.changeProvince();
        // console.log(this.addNewAddress.controls['districts']);
    }

    // resetCity(){
    //     this.addNewAddress.controls['villages'].setValue(null);
    //     this.changeCity();
    // }

    // resetVillage(){
    //  this.changeVillage();
    // }

    changeRegion(){
        if(this.addNewAddress.controls['regions'].value != 'null'){
            this.http.get(apiDescriptor.url+'users/cms/state/province/'+this.addNewAddress.controls['regions'].value).subscribe(result=>{
                if(result.status == 200){
                    var d = JSON.parse(result['_body']);
                    this.provinces = d.data;
                    // console.log(this.addNewAddress.controls['regions'].value);
                    $('#province').attr("disabled", false);
                }
                // $('#province').attr("disabled", true);
            });
        } else {
            this.addNewAddress.controls['districts'].setValue(null);
            this.addNewAddress.controls['city'].setValue(null);
            // this.addNewAddress.controls['villages'].setValue(null);
            $('#province').attr("disabled", true);
            // $('#city').attr("disabled", true);
            // $('#village').attr("disabled", true);
        }
    }

    changeProvince(){
        if(this.addNewAddress.controls['districts'].value != 'null'){
            this.http.get(apiDescriptor.url+'users/cms/state/city/'+this.addNewAddress.controls['districts'].value).subscribe(result=>{
                if(result.status == 200){
                    var d = JSON.parse(result['_body']);
                    this.cities = d.data;
                    console.log(this.cities)
                    $('#city').attr("disabled", false);
                }
            });
        } else {
            this.addNewAddress.controls['city'].setValue(null);    
            this.addNewAddress.controls['villages'].setValue(null);  
            $('#city').attr("disabled", true);
            $('#village').attr("disabled", true);
        }
    }

    // changeCity(){
    //     if(this.addNewAddress.controls['city'].value != 'null'){
    //         this.http.get(apiDescriptor.url+'users/cms/state/village/'+this.addNewAddress.controls['city'].value).subscribe(result=>{
    //             if(result.status == 200){
    //                 var d = JSON.parse(result['_body']);
    //                 this.villageAll = d.data;
    //                 console.log(this.villageAll)
    //                 $('#village').attr("disabled", false);
    //             }
    //         });
    //     } else {
    //         this.addNewAddress.controls['villages'].setValue(null);
    //         $('#village').attr("disabled", true);    
    //     }
    // }

    // changeVillage(){
    //     if(this.addNewAddress.controls['villages'].value != 'null'){
    //         console.log(this.addNewAddress.controls['villages'].value); 
    //     } else {
    //         this.addNewAddress.controls['villages'].setValue(null);
    //         $("#buttonAddress").attr("disabled", true);
    //     }
    // }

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


    submitNewAddress() {
            let data = this.addNewAddress.value;
            data.regions = parseInt(data.regions);
            data.districts = parseInt(data.districts);
            // data.city = parseInt(data.city);
            // data.villages = parseInt(data.villages);
            data.postal_code = parseInt(data.postal_code);
            // console.log(data);
            this.http.post(apiDescriptor.url+'users/profile/address',data).subscribe(result2 => {
                var d = JSON.parse(result2['_body']);
                if (result2.status == 200){
                    // this.router.navigate(['/profile/edit-profile']);
                    $('#AddNewAddress').modal('hide');
                    this.popToast('success',' Address','New Address Registered');
                    this.setData();
                    this.setAddress();
                    this.addNewAddress.reset();
                    // alert('error ' + d.message)
    
                }
                else {
                    this.popToast('error',' Address',d.message);
                    // alert('error ' + d.message)
                }
            }, error2 => {
                var d = JSON.parse(error2['_body']);
                // this.toasterService.pop('error', 'Update Profile', d.message);
                this.popToast('error',' Address',d.message);
                // alert('error ' + d.message)
            });
    }
}
