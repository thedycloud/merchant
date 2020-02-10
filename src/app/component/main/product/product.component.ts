import { Component, OnInit, AfterViewInit, ViewContainerRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '../../../../services/http-client';
import { apiDescriptor } from '../../../globals';
import { ToasterService } from 'angular2-toaster';
import { ToastsManager } from 'ng2-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { AuthService } from '../../../../services/auth';
import { Subscription } from 'rxjs';
import { DatePipe } from '@angular/common';
import { PreviousRouteService } from '../../../../services/getPreviousUrl';

declare var $: any;

@Component({
    selector: 'product',
    template: require('./product.component.html'),
    styleUrls: ['./product.component.css']
})

export class ProductComponent implements OnInit, AfterViewInit {
    
    productData: Object = {};
    productVariant: any[] = [];
    productGrouping: any[] = [];
    categories1: any[] = [];
    categories2: any[] = [];
    categories: any[] = [];
    productBrand: any[] = [];
    productRating: any[] = [];
    productImage: any[] = [];
    productSeller: any[] = [];
    productDetail: any[] = [];
    productDetailFix: {} = null;
    productReviews: any[] = [];
    detailAttributes_sku : any[] = [];
    detailAttributes_size : any[] = [];
    detailAttributes_color : any[] = [];
    private groupStat: Boolean = false;
    private groupCount: number = 0;
    private groupStart: number = 0;
    changeSlick : boolean = true;
    quantity: number = 0;
    relatedProducts: any[] = [];
    relatedEmpty: Boolean = true;

    productSizes: any[] = [];
    productColors: any[] =[];
    productStock: number = 0;
    productDetailColor: any;
    productDetailSize: any;
    breadCrumbsLv1: any;
    breadCrumbsLv3: any;
    breadCrumbsLv2: any;
    drp: boolean = false;
    private user;
    private wishlist: any[] =[];
    accessToken: string = undefined;
    subscription: Subscription;
    wishlistCount: any;

    constructor(
        public router: Router, 
        public http: HttpClient, 
        public route: ActivatedRoute, 
        public toastr: ToastsManager, 
        vcr: ViewContainerRef, 
        private spinner: NgxSpinnerService,
        private au: AuthService, private previousRouteService: PreviousRouteService) {
        this.toastr.setRootViewContainerRef(vcr);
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

    ngOnInit() {
        /** spinner starts on init */
        this.spinner.show();
        this.setData();
        this.listProductWishlist();
        this.qtyFunction();
        // console.log(this.productDetailFix);
        // setTimeout(() => {
        //     this.spinner.hide();
        // }, 3000);
       
    }

    checkStock(){
        if (this.productDetailFix['total_stock'] <= 0){
            this.productStock = this.productDetailFix['total_stock'];
            $('#stockInit').text('Out Of Stock').css("color", "#000");
            $('#AddToBag').attr('disabled', true);
            $('#quantity').attr({
                'max': this.productStock,
                'min' : 1, 
            });
        } else {
            this.productStock = this.productDetailFix['total_stock'];
            $('#stockInit').text('Stock Ready '+this.productDetailFix['total_stock']).css("color", "#FA6162");
            $('#quantity').attr({
                'max': this.productStock,
                'min' : 1, 
            });
        }
    }

    setColor(){
        let color = $('#color').val();
        if(color != 'null'){
            // console.log(color);
            $('#size').attr('disabled', false);
            this.productSizes = [];
            this.productDetail = []; 
            for (let i = 0; i < this.productVariant.length; i++) {
                if(this.productVariant[i]['color']['id'] == parseInt(color)){
                    this.productDetail.push(this.productVariant[i]);
                    this.productSizes.push(this.productVariant[i]['size']);
                }
            }
            this.productSizes.sort(function(a, b) { return a.id - b.id });
            // console.log(this.productDetail);
            $('#AddToBag').attr("disabled", true);
            $('#quantity').val(1);
            $('#stockInit').text("Choose Size").css("color", "#000");;
        } else {
            this.productDetailFix = null;
            // console.log(color);
            $('#size').val('null').change();
            $('#quantity').val(1);
            $('#size').attr('disabled', true);
            $('#AddToBag').attr("disabled", true);
            $('#stockInit').text("");
        }

    }
    
    setSize(){
        let size = $('#size').val();
        if(size != 'null'){
            // console.log(size);
            for (let i = 0; i < this.productDetail.length; i++) {
                if(this.productDetail[i]['size']['id'] == parseInt(size)){
                    this.productDetailFix = this.productDetail[i];
                }
            }
            // console.log(this.productDetailFix);
            $('#AddToBag').attr("disabled", false);
            $('#quantity').val(1);
            this.checkStock();
        } else {
            this.productDetailFix = null;
            $('#quantity').val(1);
            $('#AddToBag').attr("disabled", true);
            $('#stockInit').text("Choose Size").css("color", "#000");;
        }
    }

    setRelevanceProduct(id, idCat) {
        let filter = {"filters":[{"operator":"in","property":"category.id","values":[{"value":idCat}]}]}
        this.http.get(apiDescriptor.url+'users/products/search?category_id=0&brand_id=0&seller_id=0&limit=5&offset=0&filter='+JSON.stringify(filter)+'&sort=[{"property":"numOfOrder","direction":"desc"}]').subscribe(result => {
            if(result.status == 200) {
                let d = JSON.parse(result['_body']);
                if(d.data.result.length > 0) {
                    this.relatedProducts = [];
                    for (let i = 0; i < d.data.result.length; i++) {
                        // console.log(d.data.result[i].id, id.toString())
                        if(d.data.result[i].id != id) {
                            this.relatedProducts.push(d.data.result[i]);
                            // console.log('beda', id)
                        }
                        
                    }
                    this.relatedEmpty = false;
                } else {
                    this.relatedEmpty = true;
                }
                // console.log('relateds', this.relatedProducts)
            }
        })
    }

    seeMoreRelated(id) {
        this.router.navigate(['/category/'+this.productData['category2_slug']+'/'+id])
    }

    goToProduct(slug) {
        $('.slider-product').slick('unslick');
        window.scrollTo(0,0);
        this.router.navigate(['/product/'+slug]);
        this.spinner.show();
    }

    private addToWishlist(ids){
        // console.log('wishlist',ids)
        if(this.drp) {
            this.http.post(apiDescriptor.url+'users/products/wishlist',{product_id:ids}).subscribe(result2 => {
                // console.log(result2)
                if (result2.status == 200){
                    this.listProductWishlist();
                    this.countWishlist();
                    this.popToast('success', 'Added to Wishlist', 'This Product has been added to your Wishlist');
                }
            }, err => {
                this.popToast('error', 'Added to Wishlist', 'Something Wrong on Add to Wishlist!');
            });
        } else {
            this.popToast('error', 'Cannot add to Wishlist', 'Login to add this product to Wishlist');
            setTimeout(() => {
                this.router.navigate(['/login'])
            }, 500);
        }
    }

    private deleteFromWishlist(ids){
        // console.log('wishlist',ids)
        if(this.drp) {
            this.http.delete(apiDescriptor.url+'users/products/wishlist/'+ids).subscribe(result2 => {
                if (result2.status == 200){
                    this.popToast('success', 'Deleted from  Wishlist', 'This Product has been deleted from your Wishlist');
                    this.listProductWishlist();
                }
            });
        } else {
            this.popToast('error', 'Cannot delete from Wishlist', 'there is a problem when deleting this product from Wishlist');
        }
    }

    checkIsWishListed(ids) {
        return this.wishlist.some(function(el) {
            return el.product_id == ids
        });
    }
    
    private listProductWishlist(){
        this.subscription = this.au.auth().subscribe(message => {
            if (message){
                if (!message.error){
                    window.scrollTo(0, 0);
                    let urina = apiDescriptor.url+'users/products/wishlist/get';
                    // console.log(urina)
                    this.http.get(urina).subscribe(result2 => {
                    if (result2.status == 200){
                        var d = JSON.parse(result2['_body']);
                        var pro = []
                        this.wishlist = [];
                        this.wishlistCount = d.data;
                        // console.log(this.wishlistCount);  
                        var idx = 0;
                        for (var i=0;i<d.data.length;i++){
                            var obj = {}
                            obj['product_id'] = d.data[i].id;
                            pro.push(obj);
                            this.wishlist.push(obj);
                        }
                        if(this.wishlistCount != null){
                            if (this.wishlistCount.length > 0){
                                $('#wishlistCount').prop('hidden', false);
                                $('#wishlistCount').html(this.wishlistCount.length);
                            } else if (this.wishlistCount.length > 99){
                                $('#wishlistCount').prop('hidden', false);
                                $('#wishlistCount').html('99+');
                            } else {
                                $('#wishlistCount').prop('hidden', true);
                            }
                        } else {
                            $('#wishlistCount').prop('hidden', true);
                        }
                    }
                    this.countWishlist();
                    });
                } else {
                    $('#wishlistCount').prop('hidden', true);
                }
            } else {
                $('#wishlistCount').prop('hidden', true);
            }
        });


        
    }
    countWishlist(){

        this.subscription = this.au.auth().subscribe(message => {
            if (message){
                if (!message.error){
                    window.scrollTo(0, 0);
                    let urina = apiDescriptor.url+'users/products/wishlist/get';
                    // console.log(urina)
                    this.http.get(urina).subscribe(result2 => {
                       if (result2.status == 200){
                        var d = JSON.parse(result2['_body']);
                        this.wishlist = d.data;
                            if(this.wishlist.length > 0){
                                $('#wishlistCount').prop('hidden', false);
                                $('#wishlistCount').html(this.wishlist.length);
                            } else if(this.wishlist.length > 99) {
                                $('#wishlistCount').prop('hidden', false);
                                $('#wishlistCount').html('99+');
                            }else {
                                $('#wishlistCount').prop('hidden', true);
                            }
                        }
                    });
                } else {
                    $('#wishlistCount').prop('hidden', true);
                }
            } else {
                $('#wishlistCount').prop('hidden', true);
            }
        });
    }

    changeSlug(slug1, slug) {

        let a = slug.replace(slug1, "");
        a = a.replace(/-/g, ' ');
        let splitStr = a.toLowerCase().split(' ');
        for(let i = 0; i < splitStr.length; i++) {
            splitStr[i] = splitStr[i].charAt(0).toUpperCase() + splitStr[i].substring(1);
        }
        let str = splitStr.join(' ');
        return str;
    }

    setData(){
        this.route.params.subscribe(param => {
            // let id = param['slug'][param['slug'].length - 1];
            let id = param['slug'].substr(param['slug'].lastIndexOf('-')).substr(1);
            this.http.get(apiDescriptor.url+'users/products/'+id).subscribe(result => {
                if (result.status == 200){
                    var d = JSON.parse(result['_body']);
                    // console.log('prodesc',d)
                    this.productData = d.data;
                    this.breadCrumbsLv1 = this.changeSlug("", this.productData['category1_slug'])
                    this.breadCrumbsLv2 = this.changeSlug(this.productData['category1_slug'], this.productData['category2_slug'])
                    this.breadCrumbsLv3 = this.changeSlug(this.productData['category2_slug'], this.productData['category3_slug'])
                    // console.log(this.productData);
                    this.productImage = d.data.product_images;
                    // this.productSeller = d.data.seller;
                    // console.log(this.productImage);
                    this.productVariant = d.data.product_detail_variance;
                    let colors = [];
                    let sizes = [];
                    for (let i = 0; i < this.productVariant.length; i++) {
                        // console.log('variants', this.productVariant[i])
                        let size = this.productVariant[i].size;
                        if(sizes.length != 0) {
                            let index = sizes.findIndex(x => x.id == size.id)
                            if(index == -1) {
                                sizes.push(size)
                            }
                        } else {
                            sizes.push(size);
                        }
                        // console.log('size', sizes)
                        // console.log('size', colors)
                        let color = this.productVariant[i].color;
                        if(colors.length != 0) {
                            let index = colors.findIndex(x => x.id == color.id)
                            if(index == -1) {
                                colors.push(color)
                            }
                        } else {
                            colors.push(color)
                        }
                        // console.log('color', color.id)
                    }
                    // this.productSizes = sizes;
                    this.productDetailColor = [];
                    for (let i = 0; i < colors.length; i++) {
                        this.productDetailColor.push(colors[i].name);
                    }
                    this.productDetailColor = this.productDetailColor.join(",");
                    this.productDetailSize = [];
                    for (let i = 0; i < sizes.length; i++) {
                        this.productDetailSize.push(sizes[i].international);
                    }
                    this.productDetailSize = this.productDetailSize.join(",");
                    this.productColors = colors;
                    this.productColors.sort((a, b) => {
                        if(a.name < b.name) {
                            return -1;
                        } else if(a.name > b.name) {
                            return 1;
                        } else {
                            return 0;
                        }
                    });
                    // console.log('sizes', this.productDetailSize);
                    // console.log('colors', this.productDetailColor);
                    this.productReviews = d.data.product_reviews;

                    this.setRelevanceProduct(d.data.id, d.data.category3_id);
                    setTimeout(() => {
                        if(this.productImage.length > 1){
                            this.changeSlick = true;
                        } else{
                            this.changeSlick = false;
                        }           
                        this.setSlick();
                        this.setRate();
                        this.spinner.hide();
                    }, 1000);
                }
            }, error => {
                let url = this.previousRouteService.getPreviousUrl();
                console.log(url)
                this.router.navigate([url])
            })
        })
    }

    ngAfterViewInit(){
        
    }

    

    setSlick(){
            // SLICK
               $('.slider-product').slick({
                // lazyLoad: 'ondemand',
                   slidesToShow: 1,
                   slidesToScroll: 1,
                   arrows: true,
                   dots: true
               });

               // ZOOM
               $('.ex1').zoom();

               // STYLE GRAB
               $('.ex2').zoom({ on:'grab' });

               // STYLE CLICK
               $('.ex3').zoom({ on:'click' });	

               // STYLE TOGGLE
               $('.ex4').zoom({ on:'toggle' });

               $(".slider-review-product").slick({
                   slidesToShow: 1,
                   slidesToScroll: 1,
                   arrows: false,
                   dots: true
               });
    }

    setRate(){
        /* Javascript */
        setTimeout(() => {
            let ratings = this.productData['rating']['average'];
            if(ratings != undefined){
                // console.log(ratings);
                $(function () {
                $("#rating-product").rateYo({
                  starWidth: "30px",
                  rating: ratings,
                  readOnly: true,
                  ratedFill: "#FBD3C7"
                });   
             });
            }
        }, 1000);

    }

    addToBag(){
        let id = this.productData['id'];
        let name = this.productData['name'];
        let qty = parseInt($('#quantity').val());
        let order_notes = $('#order_notes').val();
        delete this.productData['product_detail_variance'];
        this.productData['slug'] = 'product/'+name.replace(/\s+/g, '-').toLowerCase()+'-'+id;
        if (JSON.parse(localStorage.getItem('Bag')) == null) {
            let cart: any[] = [];
            this.productData['qty'] = qty;
            this.productData['checked'] = false;
            this.productData['order_notes'] = order_notes;
            this.productData['product_detail'] = this.productDetailFix;
            cart.push(this.productData);
            localStorage.setItem('Bag_Expire', JSON.stringify(Date.now()+((24*60*60)*1000)));
            localStorage.setItem('Bag', JSON.stringify(cart));
            console.log("Bag Created");
            setTimeout(() => {
                this.popToast('success', name,'Product Added to Bag');
                if(cart.length > 0){
                    $('#cartCount').prop('hidden', false);
                    $('#cartCount').html(cart.length);
                } else if( cart.length > 99){
                    $('#cartCount').prop('hidden', false);
                    $('#cartCount').html('99+');
                }
            }, 300);
        } else if (JSON.parse(localStorage.getItem('Bag')) != null) {

            if (JSON.parse(localStorage.getItem('Bag_Expire')) < Date.now() ) {
                localStorage.removeItem('Bag_Expire');
                localStorage.removeItem('Bag');
                localStorage.setItem('Bag_Expire', JSON.stringify(Date.now()+((24*60*60)*1000)));
                localStorage.setItem('Bag', JSON.stringify([]));
                let productTemp = JSON.parse(localStorage.getItem('Bag'));
                if (!productTemp.find(x => (x.product_detail.id === this.productDetailFix['id']))){
                    this.productData['qty'] = qty;
                    this.productData['checked'] = false;
                    this.productData['order_notes'] = order_notes; 
                    this.productData['product_detail'] = this.productDetailFix;
                    productTemp.push(this.productData); 
                    setTimeout(() => {
                        this.popToast('success', name,'Product Added to Bag');
                        if(productTemp.length > 0){
                            $('#cartCount').prop('hidden', false);
                            $('#cartCount').html(productTemp.length);
                        } else if( productTemp.length > 99){
                            $('#cartCount').prop('hidden', false);
                            $('#cartCount').html('99+');
                        }
                    }, 300);
                } else {
                    let idxDetail = productTemp.findIndex((obj=> obj.product_detail.id === this.productDetailFix['id']));
                    productTemp[idxDetail].qty = qty;
                    setTimeout(() => {
                        this.popToast('success', name,'Product Updated to Bag');
                        if(productTemp.length > 0){
                            $('#cartCount').prop('hidden', false);
                            $('#cartCount').html(productTemp.length);
                        } else if( productTemp.length > 99){
                            $('#cartCount').prop('hidden', false);
                            $('#cartCount').html('99+');
                        }
                    }, 300);
                }
                localStorage.setItem('Bag', JSON.stringify(productTemp));
            } else {
                localStorage.setItem('Bag_Expire', JSON.stringify(Date.now()+((24*60*60)*1000)));
                let productTemp = JSON.parse(localStorage.getItem('Bag'));
                if (!productTemp.find(x => (x.product_detail.id === this.productDetailFix['id']))){
                    this.productData['qty'] = qty;
                    this.productData['checked'] = false;
                    this.productData['order_notes'] = order_notes; 
                    this.productData['product_detail'] = this.productDetailFix;
                    productTemp.push(this.productData); 
                    setTimeout(() => {
                        this.popToast('success', name,'Product Added to Bag');
                        if(productTemp.length > 0){
                            $('#cartCount').prop('hidden', false);
                            $('#cartCount').html(productTemp.length);
                        } else if (productTemp.length > 99){
                            $('#cartCount').prop('hidden', false);
                            $('#cartCount').html('99+');
                        }
                    }, 300);
                } else {
                    let idxDetail = productTemp.findIndex((obj=> obj.product_detail.id === this.productDetailFix['id']));
                    productTemp[idxDetail].qty = qty;
                    setTimeout(() => {
                        this.popToast('success', name,'Product Updated to Bag');
                        if(productTemp.length > 0){
                            $('#cartCount').prop('hidden', false);
                            $('#cartCount').html(productTemp.length);
                        } else if (productTemp.length > 99) {
                            $('#cartCount').prop('hidden', false);
                            $('#cartCount').html('99+');
                        }
                    }, 300);
                }
                localStorage.setItem('Bag', JSON.stringify(productTemp));
            }
            }            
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

    validationStock(){
        if ($("#quantity").val() >= this.productStock) {
            $("#quantity").val(this.productStock)
        }
    }

    qtyFunction(){
        
        $("#quantity").on("input change keydown", function() {
            if (/^0/.test(this.value)) {
              this.value = this.value.replace(/^0/, "")
            }
            if(this.value >= this.productStock){
                this.value = this.value.replace(this.productStock);
            }
          })

          

        function incrementValue(e) {
            e.preventDefault();
            var fieldName = $(e.target).data('field');
            var parent = $(e.target).closest('div');
            var max = parseInt($('#quantity').attr('max'));
            var currentVal = parseInt(parent.find('input[name=' + fieldName + ']').val(), 10);
          
            if (!isNaN(currentVal)) {
                if (currentVal < max) {
                    parent.find('input[name=' + fieldName + ']').val(currentVal + 1);
                } else {
                    parent.find('input[name=' + fieldName + ']').val(currentVal);
                }
            } else {
              parent.find('input[name=' + fieldName + ']').val(1);
            }
          }
          
          function decrementValue(e) {
            e.preventDefault();
            var fieldName = $(e.target).data('field');
            var parent = $(e.target).closest('div');
            var currentVal = parseInt(parent.find('input[name=' + fieldName + ']').val(), 10);
          
            if (!isNaN(currentVal) && currentVal > 1) {
              parent.find('input[name=' + fieldName + ']').val(currentVal - 1);
            } else {
              parent.find('input[name=' + fieldName + ']').val(1);
            }
          }
          
          $('.input-group').on('click', '.button-plus', function(e) {
            incrementValue(e);
          });
          
          $('.input-group').on('click', '.button-minus', function(e) {
            decrementValue(e);
          });
          
    }
}