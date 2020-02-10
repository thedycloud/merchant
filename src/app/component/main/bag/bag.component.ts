import { Component, OnInit, AfterViewInit, ViewContainerRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '../../../../services/http-client';
import { apiDescriptor } from '../../../globals';
import { ToastsManager } from 'ng2-toastr';
import { FormBuilder } from '@angular/forms';
import { AuthService } from '../../../../services/auth';
import { Subscription } from 'rxjs';
declare var $: any;


@Component({
    selector: 'bag',
    template: require('./bag.component.html'),
    styleUrls: ['./bag.component.css']
})

export class BagComponent implements OnInit, AfterViewInit {
    subscription: Subscription;
    drp: boolean = false;
    private user;
    private accessToken: string = undefined;
    checkout: boolean = false;
    cart: any[] = [];
    subtotal: number;
    allCheck: boolean;


    constructor(private http: HttpClient,private au: AuthService,private router: Router, public toastr: ToastsManager,
        vcr: ViewContainerRef,
        public fb: FormBuilder){
            if (JSON.parse(localStorage.getItem('Bag')) == null) {
                localStorage.setItem('Bag', JSON.stringify(this.cart));
                this.toastr.setRootViewContainerRef(vcr);
            }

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
            }
        });

    }

    


    ngOnInit(){
        window.scrollTo(0, 0);
        this.setData();
        var quantitiy = 0;
        if(JSON.parse(localStorage.getItem('Bag_Expire')) != null){
            if(JSON.parse(localStorage.getItem('Bag_Expire')) < Date.now()){
                localStorage.removeItem('Bag_Expire');
                localStorage.removeItem('Bag');
            }
        }
        let checkedLength = this.cart.filter(e => e['checked'] == true).length;
        this.allCheck =  this.cart.length == checkedLength;
        
    }

    ngAfterViewInit(){

    }

    checkoutFunction(){
        if(this.cart.find(x => x.checked == true)){
            this.checkout = true;
        } else  {
            this.checkout = false;
        }

    }

    setData(){

            this.cart = JSON.parse(localStorage.getItem('Bag'));
            let tempPrice = 0;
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
            } else {
                $('#cartCount').prop('hidden', true);
            }
            // console.log('checkbox', this.cart.find(x => x.checked))
            this.checkoutFunction();
            for (let i = 0; i < this.cart.length; i++) {
                this.http.get(apiDescriptor.url+"users/products/"+this.cart[i]['id']).subscribe(result =>{
                    if (result.status == 200){
                        var d = JSON.parse(result['_body']);
                        var masterProduct = d.data;
                        // console.log(masterProduct);
                        // console.log(masterProduct['product_detail_variance'].find(x => x.id == this.cart[i]['product_detail']['id']));
                        this.cart[i]['product_detail'] = masterProduct['product_detail_variance'].find(x => x.id == this.cart[i]['product_detail']['id']);
                        $(`#quantity_${this.cart[i]['product_detail']['id']}`).attr({
                            'max': this.cart[i]['product_detail']['total_stock'],
                            'min' : 1, 
                        });
                        if(this.cart[i]['product_detail']['total_stock'] > 0){
                            $(`#checked_${this.cart[i]['product_detail']['id']}`).attr('disabled'); 
                        }
                    }
                });
                if(this.cart[i]['checked'] === true){
                    tempPrice = tempPrice + this.cart[i]['price_display'] * this.cart[i]['qty']; 
                    this.subtotal = tempPrice;
                } else{
                    this.subtotal = tempPrice;
                }
                

            }
            // console.log(this.cart);
            localStorage.setItem('Bag', JSON.stringify(this.cart));

    }

    deleteOnBag(id){
        this.cart.splice(this.cart.findIndex(e => e.product_detail.id === id),1);
        localStorage.setItem('Bag', JSON.stringify(this.cart));
        console.log(this.cart);
        this.setData();
    }

    ngOnDestroy() {
        this.subscription.unsubscribe();
    }

    handleZero(id){
        let idx = this.cart.findIndex((obj=> obj.product_detail.id === id));
        let stock = this.cart[idx]['product_detail']['total_stock'];
        console.log(stock);
        $(`#quantity_${id}`).on("input", function() {
            if (/^0/.test(this.value)) {
              this.value = this.value.replace(/^0/, "")
            } else if(this.value > stock){
                $(`#quantity_${id}`).val(stock);
            }
          })
    }

    focusOutFunction(id){
        let qty = parseInt($('#quantity_'+id).val());
        console.log(qty);
        if (JSON.parse(localStorage.getItem('Bag')) != null) {
            let productTemp = JSON.parse(localStorage.getItem('Bag'));
            let idx = productTemp.findIndex((obj=> obj.product_detail.id === id));
            productTemp[idx].qty = qty;
            localStorage.setItem('Bag', JSON.stringify(productTemp));
        }
        this.setData();
    }

    checkAll() {
        if (this.cart != null) {
            let productTemp = this.cart;
            for (let i = 0; i < productTemp.length; i++) {
                productTemp[i]['checked'] = !this.allCheck;
            }
            this.allCheck = !this.allCheck;
            localStorage.setItem('Bag', JSON.stringify(productTemp));
            this.setData();
        }
    }

    checked(id){
        if (this.cart != null) {
            let productTemp = this.cart;
            let idx = productTemp.findIndex((obj=> obj.product_detail.id === id));
            console.log(productTemp[idx]['product_detail']['total_stock']);
            if(productTemp[idx]['product_detail']['total_stock'] > 0){
                if($(`#checked_${id}`).prop('checked')){
                    productTemp[idx]['checked'] = true;    
                    localStorage.setItem('Bag', JSON.stringify(productTemp));
                    console.log(productTemp[idx]['checked']);
                    this.setData();
                    // console.log($(`#checked_${id}`).prop('checked'));
                    // this.setData();
                } else {
                    $(`#checked_${id}`).prop('');
                    productTemp[idx]['checked'] = false;
                    localStorage.setItem('Bag', JSON.stringify(productTemp));
                    console.log(productTemp[idx]['checked']);
                    this.setData();
                    // productTemp[idx].checked = false;
                    // localStorage.setItem('Bag', JSON.stringify(productTemp));
                    // console.log($(`#checked_${id}`).prop('checked'));
                }
            } else {
                $(`#checked_${id}`).prop('');
                productTemp[idx]['checked'] = false;
                localStorage.setItem('Bag', JSON.stringify(productTemp));
                console.log(productTemp[idx]['checked']);
                this.setData();
            }
            // this.setData();
        }
    }

    
    
    qtyMinus(e, id){
        e.preventDefault();
            var fieldName = $(e.target).data('field');
            var parent = $(e.target).closest('div');
            var currentVal = parseInt(parent.find('input[name=' + fieldName + ']').val(), 10);
          
            if (!isNaN(currentVal) && currentVal > 1) {
              parent.find('input[name=' + fieldName + ']').val(currentVal - 1);
            } else {
              parent.find('input[name=' + fieldName + ']').val(1);
            }
        let qty = parseInt($('#quantity_'+id).val());
        console.log(qty);
        if (JSON.parse(localStorage.getItem('Bag')) != null) {
            let productTemp = JSON.parse(localStorage.getItem('Bag'));
            let idx = productTemp.findIndex((obj=> obj.product_detail.id === id));
            if (productTemp[idx].qty > 1) {
                productTemp[idx].qty --;
            }
            localStorage.setItem('Bag', JSON.stringify(productTemp));
        }
        this.setData();
    }

    validationStock(id){
        let idx = this.cart.findIndex((obj=> obj.product_detail.id === id));
        let stock = this.cart[idx]['product_detail']['total_stock'];
        if ($(`#quantity_${id}`).val() >= stock) {
            $(`#quantity_${id}`).val(stock);
        }
    }

    qtyPlus(e, id){
        // e.preventDefault();
        // var fieldName = $(e.target).data('field');
        // var parent = $(e.target).closest('div');
        // var currentVal = parseInt(parent.find('input[name=' + fieldName + ']').val(), 10);
        // var max = parseInt($(`#quantity_${id}`).attr('max'));
        // if (!isNaN(currentVal)) {
        //     if(currentVal < max){
        //         parent.find('input[name=' + fieldName + ']').val(currentVal + 1);
        //     } else {
        //         parent.find('input[name=' + fieldName + ']').val(currentVal);
        //     }
        // } else {
        //   parent.find('input[name=' + fieldName + ']').val(1);
        // }
        let qty = parseInt($('#quantity_'+id).val());
        let max = parseInt($(`#quantity_${id}`).attr('max'));
        if (JSON.parse(localStorage.getItem('Bag')) != null) {
            let productTemp = JSON.parse(localStorage.getItem('Bag'));
            let idx = productTemp.findIndex((obj=> obj.product_detail.id === id));
            if(qty < max){
                productTemp[idx].qty ++;
                console.log(productTemp[idx].qty);
            } else {
                productTemp[idx].qty = qty;
                console.log(productTemp[idx].qty);
            }
            localStorage.setItem('Bag', JSON.stringify(productTemp));
        }
        this.setData();
    }
}