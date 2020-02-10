import { Component, OnInit, ViewContainerRef } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router, NavigationEnd,ActivatedRoute } from '@angular/router';
import { HttpClient } from '../../../../../services/http-client';
import { defaultLang, apiDescriptor } from '../../../../globals';
import { ToasterContainerComponent, ToasterService, ToasterConfig } from 'angular2-toaster';
import { Title } from '@angular/platform-browser';
import { Subscription } from 'rxjs/Subscription';
import { AuthService } from '../../../../../services/auth';
import { ToastsManager } from 'ng2-toastr';
import { NgxSpinnerService } from 'ngx-spinner';

declare var $:any;

@Component({
    selector: 'detail-brand',

    template: require('./detail-brand.component.html'),
    styleUrls: ['./detail-brand.component.css']
})

export class DetailBrandComponent implements OnInit {
    
    private isEmpty:Boolean = false;
    private product: any[] = [];
    brandId: number = 0;
    brandName: String;
    limit: any = 8;
    private brand: any = [];
    categories: any[];
    categoryId: any;
    allProductChecked: Boolean = true;
    filter: {};
    sort: {};
    // public fromPrice: Number = 0;
    public fromPrice: any = '0';
    public toPrice: any = '10.000.000';
    // public toPrice: Number = 10000000;
    // minPrice: any;
    maxPrice: Number;
    minPrice: Number;
    // maxPrice: any;
    private wishlist: any[] =[];
    param: String;
    subscription: Subscription;
    accessToken: string = undefined;
    drp: boolean = false;
    private user;
    offset: number = 0;
    filterCategory: any[] = [];
    slug: any;
    p: number = 1;
    itemPerPage: number = 15;
    totalProduct: any;

    constructor(
        private http: HttpClient,
        private router: Router,
        toasterService: ToasterService,
        private titleService: Title,
        private au: AuthService,
        public toastr: ToastsManager,
        vcr: ViewContainerRef,
        private activatedRoute: ActivatedRoute,
        private spinner: NgxSpinnerService
    ) {
        this.minPrice = 0;
        this.maxPrice = 10000000;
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
        this.toastr.setRootViewContainerRef(vcr);
        this.setCategories();
    }

    pageChange(event) {
        window.scrollTo(0,0)
        const urlParam = Object.assign({}, this.activatedRoute.snapshot.queryParams);
        urlParam['p'] = event;
        this.router.navigate(['/shop-by-brands'], {
            queryParams: urlParam
        })
    }

    ngOnInit() {
        this.activatedRoute.params.subscribe(param => {
            this.spinner.show();
            if(param['slug'] != undefined) {
                this.slug = param['slug'];
                this.brandId = param['slug'].substr(param['slug'].lastIndexOf('-')).substr(1);
                let nameIndex = param['slug'].lastIndexOf("-", param['slug'].length);
                this.brandName = param['slug'].substr(0, nameIndex).replace(/-/g, " ")
                if(isNaN(this.brandId) != true) {
                    this.http.get(apiDescriptor.url+'users/cms/brand/all').subscribe(result => {
                        if (result.status == 200){
                            var d = JSON.parse(result['_body']);
                            let brands = d.data;
                            for(let i=0; i < brands.length; i++) {
                                if(brands[i].id == this.brandId) {
                                    if(brands[i].name.toLowerCase() == this.brandName) {
                                        this.brand = brands[i];
                                    }
                                }
                            }
                            this.limit = 8;
                            this.activatedRoute.queryParams.subscribe(params => {
                                this.sort = {"property":"name","direction":"asc"};
                                console.log('QP', params['c']);
                                if(params['c'] != '' && params['c'] != undefined) {
                                    console.log('category', params['c'] != null)
                                    this.filterCategory = params['c'].split(',');
                                    this.categoryId = [];
                                    this.allProductChecked = false;
                                    for (let i = 0; i < this.filterCategory.length; i++) {
                                        this.categoryId.push({"value": parseInt(this.filterCategory[i])});
                                    }
                                }
                                if((params['from'] && params['to']) != (undefined || '' || null)) {
                                    console.log('from', params['from'], 'to', params['to'])
                                    this.fromPrice = params['from'];
                                    this.fromPrice = parseInt(this.fromPrice).toLocaleString('id');
                                    this.toPrice = params['to'];
                                    this.toPrice = parseInt(this.toPrice).toLocaleString('id');
                                }
                                if(params['sort'] != '' && params['sort'] != undefined) {
                                    if(params['sort'] == 'popular') {
                                        this.sort = {"property":"numOfOrder","direction":"desc"}
                                    } else if(params['sort'] == 'discount') {
                                        this.sort = {"property":"discount","direction":"desc"}
                                    } else if(params['sort'] == 'lowest_price') {
                                        this.sort = {"property":"priceDisplay","direction":"asc"}
                                    } else if(params['sort'] == 'highest_price') {
                                        this.sort = {"property":"priceDisplay","direction":"desc"}
                                    } else if(params['sort'] == 'name_asc') {
                                        this.sort = {"property":"name","direction":"asc"}
                                    }
                                } else {
                                    this.sort = {"property":"numOfOrder","direction":"desc"}
                                }
                                this.listProduct();
                                if(this.drp) {
                                    this.listProductWishlist();
                                }
                            });
                        }
                    });
                } else {
                    this.router.navigate(['/brands']);
                }
            } else {
                this.router.navigate(['/shop-by-brands']);
            }
        })
        // this.filter = {"logic":"and","filters":[{"property":"brand.id","operator":"in","values":[{"value":this.brandId}]}]};
    }

    fromPriceChange(e) {
        let instance = $(".js-range-slider").data("ionRangeSlider");
        let val = e.target.value;
        console.log(val)
        if(val != ''){
            let num = val.replace(/\D/g,'');
            val = parseInt(num);
            if (val < this.minPrice) {
                val = this.minPrice;
            } else if (val > (parseInt(this.toPrice.replace(/\D/g,'')))) {
                val = parseInt(this.toPrice.replace(/\D/g,''));            
            }
            this.fromPrice = parseInt(val).toLocaleString('id');
            let separator3 = parseInt(val).toLocaleString('id');
            $('#fromPrice').prop("value", separator3);
            instance.update({
                from: val
            });
        } else {
            $('#fromPrice').prop("value", (this.minPrice).toLocaleString('id'));
        }

    }

    toPriceChange(e) {
        let instance = $(".js-range-slider").data("ionRangeSlider");
        let val = e.target.value;
        if(val != '') {
            let num = val.replace(/\D/g,'');
            val = parseInt(num);
            if (val < (parseInt(this.fromPrice.replace(/\D/g,'')))) {
                val = parseInt(this.fromPrice.replace(/\D/g,''));
            } else if (val > this.maxPrice) {
                val = this.maxPrice;
            }
            this.toPrice = parseInt(val).toLocaleString('id');
            let separator3 = parseInt(val).toLocaleString('id');
            $('#toPrice').prop("value", separator3);
            instance.update({
                to: val
            });
        } else {
            $('#toPrice').prop("value", (this.maxPrice).toLocaleString('id'));
        }

    }

    private setCategories() {
        this.http.get(apiDescriptor.url+'users/cms/categories').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                let category = d.data;
                this.categories = [];
                for(let i=0;i<category.length;i++) {
                    if(category[i].name.toLowerCase() == 'jewelry' || category[i].name.toLowerCase() == 'jewellery' || category[i].name.toLowerCase() == 'jewelery') {
                        for(let j=0; j<category[i].sub_category.length; j++) {
                            this.categories.push(category[i].sub_category[j]);
                        }
                    } else if(category[i].name.toLowerCase() == 'logam mulia') {
                        for(let j=0; j<category[i].sub_category.length; j++) {
                            this.categories.push(category[i].sub_category[j]);
                            console.log('categories', this.categories)
                        }
                    }
                }
            }
        });
    }

    // getMore() {
    //     this.limit = this.limit + this.limit;
    // }

    addDeleteFilterCategory(id) {
        this.allProductChecked = false;
        // this.filterCategory.push(id)
        let filterCategory = this.filterCategory.find(category => category == id)
        if(filterCategory) {
            this.filterCategory = this.filterCategory.filter(function(el) {
                return el != id;
            })
            console.log(this.filterCategory)
        } else {
            this.filterCategory.push(id)
            console.log(this.filterCategory)
        }
    }

    allProductCheck() {
        this.allProductChecked = !this.allProductChecked;
        this.filterCategory = [];
    }

    togglechecked(type, id) {
        // if(type == 'category') {
        //     if(this.categoryId != undefined) {
        //         return (this.categoryId.indexOf(id) != -1) ? true : false;
        //     }
        // }
        if(type == 'category') {
            return this.filterCategory.some(function(el) {
                return el == id
            });
        }
    }
    
    sorting(type) {
        window.scrollTo(0,0)
        let url = this.router.url;
        let qm = url.indexOf("?");
        console.log(qm)
        if(qm > -1) {
            url = url.slice(0, qm);
        }
        const urlParam = Object.assign({}, this.activatedRoute.snapshot.queryParams);
        if(type == 'lPrice') {
            this.sort = {"property":"priceDisplay","direction":"asc"}
            urlParam['sort'] = 'lowest_price';
            urlParam['p'] = 1;
        } else if(type == 'hPrice') {
            this.sort = {"property":"priceDisplay","direction":"desc"}
            urlParam['sort'] = 'highest_price';
            urlParam['p'] = 1;
        } else if(type == 'name') {
            this.sort = {"property":"name","direction":"asc"}
            urlParam['sort'] = 'name_asc';
            urlParam['p'] = 1;
        } else if(type == 'discount') {
            this.sort = {"property":"discount","direction":"desc"}
            urlParam['sort'] = 'discount';
            urlParam['p'] = 1;
        } else if(type == 'popular'){
            this.sort = {"property":"numOfOrder","direction":"desc"}
            urlParam['sort'] = 'popular';
            urlParam['p'] = 1;
        }
        this.router.navigate([url], {
            queryParams: urlParam
        })
    }
    
    submitFilter() {
        console.log(this.fromPrice+'-'+this.toPrice)
        var slider = $(".js-range-slider").data("ionRangeSlider");
        this.fromPrice = slider.result.from;
        this.toPrice = slider.result.to;
        // this.filter = {"logic":"and","filters":[{"property":"brand.id","operator":"in","values":[{"value":this.brandId}]}]};

        // if(this.allProductChecked) {
        //     this.filter = undefined;
        //     this.categoryId = undefined;
        // }
        // if(this.categoryId != undefined && this.categoryId != []) {
        //     this.filter['filters'].push({"property":"category.id","operator":"in","values":this.categoryId});
        // } else {
        //     this .filter = {"logic":"and","filters":[{"property":"brand.id","operator":"in","values":[{"value":this.brandId}]}]};
        // }

        // this.filter['filters'].push({"property":"price","operator":"greater_than_or_equals","values":[{"value":this.fromPrice}]},
        // {"property":"price","operator":"less_than_or_equals","values":[{"value":this.toPrice}]});

        // console.log(this.filter['filters'])
        // this.listProduct();
        this.router.navigate(['/shop-by-brands/'+this.slug], {
            queryParams: {
                c: this.filterCategory.toString(),
                from: this.fromPrice,
                to: this.toPrice
            }
        })
    }

    private listProduct(){
        let urina;
        let filter = {"logic":"and","filters":[]};
        
        if(this.filterCategory.length != 0 && this.categoryId != (null || undefined)) {
            console.log('category filter', this.filterCategory.length != 0)
            filter['filters'].push({"property":"category.id","operator":"in","values":this.categoryId});
        }

        if((this.fromPrice && this.toPrice) != (undefined || null)) {
            filter['filters'].push({"property":"price","operator":"greater_than_or_equals","values":[{"value":parseInt(this.fromPrice.replace(/\D/g,''))}]},{"property":"price","operator":"less_than_or_equals","values":[{"value":parseInt(this.toPrice.replace(/\D/g,''))}]})
        }
        
        urina = apiDescriptor.url+'users/products/search?category_id=0&brand_id='+this.brand.id+'&seller_id=0&limit='+this.limit+'&offset='+(this.limit * (this.p - 1))+'&filter='+JSON.stringify(filter)+'&filter='+JSON.stringify(filter)+'&sort=['+JSON.stringify(this.sort)+']';
        
        console.log("id brand", this.brand);
        if(this.brand['id'] != undefined) {
            this.http.get(urina).subscribe(result2 => {
                if (result2.status == 200){
                    var d = JSON.parse(result2['_body']);
                    this.totalProduct = d.meta.total;
                    console.log(d.meta.total);
                    if (d.data.result.length==0){
                        this.isEmpty = true
                    } else {
                        this.isEmpty = false
                    }
                    var pro = []
                    this.product = []
                    var idx = 0;
                    for (var i=0;i<d.data.result.length;i++){
                        var obj = {}
                        obj['condition'] = 'New';
                        obj['image_main'] = d.data.result[i].image_url;
                        obj['image_thumbnail'] = [];
                        if (d.data.result[i].product_images.length>0){
                            for (var j=0;j<d.data.result[i].product_images.length;j++){
                                if (d.data.result[i].product_images[j].full_image_url.length>0){
                                 obj['image_thumbnail'].push(d.data.result[i].product_images[j].full_image_url)
                                }
     
                            }
                        }
                        else obj['image_thumbnail'] = [d.data.result[i].image_url];
                        obj['image_secondary'] = [d.data.result[i].product_images[1].medium_image_url];
                        obj['num_of_feedback'] = d.data.result[i].count_rating;
                        obj['num_of_order'] = d.data.result[i].num_of_order;
                        obj['num_of_review'] = d.data.result[i].count_rating;
                        obj['price'] = d.data.result[i].price;
                        obj['price_discount'] = d.data.result[i].discount;
                        obj['product_id'] = d.data.result[i].id;
                        obj['product_code'] = d.data.result[i].product_code;
                        obj['product_slug'] = d.data.result[i].slug;
                        obj['product_name'] = d.data.result[i].name;
                        obj['rating'] = d.data.result[i].average_rating;
                        obj['seller_id'] = d.data.result[i].seller.id;
                        obj['seller_name'] = d.data.result[i].seller.name;
                        obj['brand_name'] = d.data.result[i].brand_name;
                        obj['shipping_type'] = '1';
                        obj['seller_reputation'] = d.data.result[i].seller.rating;
                        obj['currency'] = d.data.result[i].currency;
                        obj['sr'] = [0,1,2]
                        obj['discount'] = d.data.result[i].discount;
                        if (d.data.result[i]['discount_type']=='0'){
                            obj['pDisplay'] = d.data.result[i]['price']
                            obj['pType'] = false;
                        }
                        else {
                            obj['pDisplay'] = d.data.result[i]['price_display']
                            obj['pBefore'] = d.data.result[i]['price']
                            obj['pType'] = true;
                            if (d.data.result[i]['discount_type']==1){
                                obj['pDType'] = '';
                            }
                            else obj['pDType'] = '%';
     
                        }
                        if(d.data.result[i].discount>0){
                            obj['is_discount'] = true
                        }
                        else obj['is_discount'] = false
                        pro.push(obj);
                        this.product.push(obj)
     
                        for (var j=0;j<this.product[i]['image_thumbnail'].length;j++){
                            this.product[i]['image_thumbnail'][j] = {idx:idx,image:this.product[i]['image_thumbnail'][j],cl:(j==0?'active':'')}
                            idx++;
                        }
                    }
                    setTimeout(() => {
                        this.spinner.hide();
                    }, 3000);
                    console.log('productlist',this.product)
                }
     
            },
            error2 => {
                console.log(error2);
            });
        } else {
            this.popToast("error", "Not found", "Brand not found, or check the spelling on url");
            setTimeout(() => {
                this.router.navigate(['brands'])
            }, 500);
        }
    }

    private listProductWishlist(){
        window.scrollTo(0, 0);
        let urina = apiDescriptor.url+'users/products/wishlist/get';
        console.log(urina)
        this.http.get(urina).subscribe(result2 => {
           if (result2.status == 200){
               var d = JSON.parse(result2['_body']);
               console.log(d.data);
               if(this.param == 'wishlist') {
                if (d.data.length==0){
                    this.isEmpty = true
                }
                else {
                    this.isEmpty = false
                }
               this.product = []
            }
                var pro = []
                this.wishlist = [];
               var idx = 0;
               for (var i=0;i<d.data.length;i++){
                   var obj = {}
                   if(this.param != 'wishlist') {
                        obj['product_id'] = d.data[i].id;
                        pro.push(obj);
                        this.wishlist.push(obj);
                   }
               }
               console.log('productlist',this.product)
               console.log('wishlist',this.wishlist)
           }

        },
        error2 => {
            console.log(error2);
        });
    }

    private addToWishlist(ids){
        // console.log('wishlist',ids)
        if(this.drp) {
            this.http.post(apiDescriptor.url+'users/products/wishlist',{product_id:ids}).subscribe(result2 => {
                console.log(result2)
                if (result2.status == 200){
                    this.popToast('success', 'Added to Wishlist', 'This Product has been added to your Wishlist');
                }
            }, err => {
                this.deleteFromWishlist(ids)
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
                    if(this.param == 'wishlist') {
                        this.listProductWishlist();
                    }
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

    ngAfterViewInit(){
        $("#filter-trigger").click(function(){
            $(".filter-form").fadeIn();
        })

        $(".submit-filter").click(function(){
            $(".filter-form").fadeOut();
        })
        this.activatedRoute.queryParams.subscribe(params => {
            if((params['from'] && params['to']) != undefined) {
                $(".js-range-slider").ionRangeSlider({
                    type: "double",
                    min: this.minPrice,
                    max: this.maxPrice,
                    from: params['from'],
                    to: params['to'],
                    prefix: 'Rp. ',
                    step: 50000,
                    prettify_enabled: true,
                    prettify_separator: ".",
                    values_separator: " - ",
                    force_edges: true,
                    onChange: function(data){
                        let separatorFrom = parseInt(data.from).toLocaleString('id');
                        let separatorTo = parseInt(data.to).toLocaleString('id');
                        $('#fromPrice').prop("value", separatorFrom)
                        $('#toPrice').prop("value", separatorTo)
                    }
                });
            } else {
                $(".js-range-slider").ionRangeSlider({
                    type: "double",
                    min: this.minPrice,
                    max: this.maxPrice,
                    from: this.minPrice,
                    to: this.maxPrice,
                    prefix: 'Rp. ',
                    step: 50000,
                    prettify_enabled: true,
                    prettify_separator: ".",
                    values_separator: " - ",
                    force_edges: true,
                    onChange: function(data){
                        let separatorFrom = parseInt(data.from).toLocaleString('id');
                        let separatorTo = parseInt(data.to).toLocaleString('id');
                        $('#fromPrice').prop("value", separatorFrom)
                        $('#toPrice').prop("value", separatorTo)
                    }
                });
            }
        });
    }
}