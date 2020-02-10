import {
    Component,
    OnInit,
    ViewContainerRef,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../globals';
import { HttpClient } from '../../../../services/http-client';
//import { ActivatedRoute } from '@angular/router';
import { Router,ActivatedRoute } from '@angular/router';
import { CartService } from '../../../../services/cart-service';
import { AuthService } from '../../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import {ToasterContainerComponent, ToasterService} from 'angular2-toaster';
import { CookieService } from 'angular2-cookie/core';
import { stringify } from 'querystring';
import { ToastsManager } from 'ng2-toastr';
import { PreviousRouteService } from '../../../../services/getPreviousUrl';
import { NgxSpinnerService } from "ngx-spinner";
declare var require:(any);
declare var $:(any);
declare var NinjaSlider:(any);
declare var ThumbnailSlider:(any);

@Component({
    selector: 'product-list',
    template: require('./productList.view.html'),
    styleUrls: ['style.css'],
    providers: [ToasterService]
})
export class ProductListComponent implements OnInit {
    private content: any[];
    private category: Object = {};
    private brand: any[] = [];
    private banner: any[] = [];
    private banner1: Object = {};
    private banner2: Object = {};
    private banner3: Object = {};
    private banner4: Object = {};
    private banner5: Object = {};
    private banner6: Object = {};
    private brandImage: any[] = [];
    private topSales: any[] = [];
    private product: any[] = [];
    private wishlist: any[] =[];
    private wishlistCount: any[] =[];
    private productData:Object = {};
    private sliderStat:Boolean = false;
    private sizes: string = 'Size';
    private sizes_id: string = 'Size';
    accessToken: string = undefined;
    subscription: Subscription;
    private reviewForm: Object = {title:"",description:""};
    sub: any;
    public config: Object = {
        id: 'custom',
        itemsPerPage: 9,
        currentPage: 1
    };
    private productFilterMain: Object = {};
    //private productFilter: Object = {filters: []};
    private productFilter: any[] = [];
    private productFilterBrand: Object = {};
    private productSort: any[] = [];
    private source: String = 'category';
    private toasterService: ToasterService;
    private sourceValue: String = '';
    private sourceDisplay: String = '';
    private cat:any[] = [];
    private catOri:any[] = [];
    myjson:any=JSON;
    subscriptionCart: Subscription;
    private cartCount:number = 0;
    private cartAmount:number = 0;
    private cartDetail:any[] = [];
    private isEmpty:Boolean = false;

    allProductChecked: Boolean = true;
    hideCategoryFilter: Boolean = false;
    hideFilter: Boolean = false;
    hideSort: Boolean = false;
    title: String;
    lvl3Cat: Number;
    searchText: String;
    param: String;
    filter: {};
    sort: {};
    // public fromPrice: Number = 0;
    public fromPrice: any = '0';
    public toPrice: any = '10.000.000';
    // public toPrice: Number = 10000000;
    // minPrice: any;
    minPrice: Number;
    // maxPrice: any;
    maxPrice: Number;
    brandId: any;
    brands: any[];
    categories: any[];
    categoryId: any;
    slugAC: String;
    drp: boolean = false;
    private user;
    offset: number = 0;
    filterCategory: any[] = [];
    filterBrand: any[] = [];
    p: number;
    itemPerPage: number;
    totalProduct: any;
    totalProductWishlist: any;

    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        toasterService: ToasterService,
        private au: AuthService,
        public toastr: ToastsManager,
        vcr: ViewContainerRef,
        private _cookieService: CookieService,
        private cartSvc: CartService,
        private spinner: NgxSpinnerService, 
        private previousRouteService: PreviousRouteService) {
            this.toasterService = toasterService;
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
                    this.route.params.subscribe(param => {
                        if(param['slug'] == 'wishlist') {
                            let url = this.previousRouteService.getPreviousUrl();
                            this.router.navigate([url])
                        }
                    });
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

            // this.subscriptionCart = this.cartSvc.sub().subscribe( message=>{
            //     this.cartCount = message.length;
            //     this.cartAmount = 0;
            //     this.cartDetail = [];
            //     for (var i=0;i<message.length;i++){
            //         this.cartAmount += parseInt(message[i].price);
            //         this.cartDetail.push(message[i])
            //     }
            // })
            this.minPrice = 0;
            this.maxPrice = 10000000;
            this.route.params.subscribe(param => {
                this.lvl3Cat = param['id'];
                this.param = param['slug']
                let a;
                if(param['slug2'] != undefined) {
                    a = param['slug2']
                    this.slugAC = param['slug']+'/'+param['slug2'];
                    this.searchText = param['slug2'];
                } else {
                    if(param['slug'] == 'search') {
                        a = "All product";
                        this.searchText = "";
                    } else {
                        a = param['slug']
                    }
                }
                a = a.replace(/-/g, ' ');
                let splitStr = a.toLowerCase().split(' ');
                for(let i = 0; i < splitStr.length; i++) {
                    splitStr[i] = splitStr[i].charAt(0).toUpperCase() + splitStr[i].substring(1);
                }
                if(this.param == 'banner' || this.param == 'promo') {
                    splitStr.pop();
                    this.title = splitStr.join(' ');
                } else {
                    this.title = splitStr.join(' ');
                }
            })
            this.setBrand();
            this.setCategories();
            this.toastr.setRootViewContainerRef(vcr);
        }

    pageChange(event) {
        window.scrollTo(0,0)
        let url = this.router.url;
        let qm = url.indexOf("?");
        console.log(qm)
        if(qm > -1) {
            url = url.slice(0, qm);
        }
        const urlParam = Object.assign({}, this.route.snapshot.queryParams);
        urlParam['p'] = event;
        this.router.navigate([url], {
            queryParams: urlParam
        })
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

    private setBrand() {
        this.http.get(apiDescriptor.url+'users/cms/brand').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.brands = d.data;
            }
        });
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
                            if(this.lvl3Cat != undefined) {
                                console.log(this.categories.filter(e => e.sub_category['id'] == this.lvl3Cat));
                            }
                        }
                    } else if(category[i].name.toLowerCase() == 'logam mulia') {
                        for(let j=0; j<category[i].sub_category.length; j++) {
                            this.categories.push(category[i].sub_category[j]);
                        }
                    }
                }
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
                            } else if(this.wishlist.length > 99){
                                $('#wishlistCount').prop('hidden', false);
                                $('#wishlistCount').html('99+'); 
                            } else {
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

    private addToWishlist(ids){
        // console.log('wishlist',ids)
        if(this.drp) {
            this.http.post(apiDescriptor.url+'users/products/wishlist',{product_id:ids}).subscribe(result2 => {
                // console.log(result2)
                if (result2.status == 200){
                    // this.listProductWishlist();
                    this.countWishlist();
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
                    this.countWishlist();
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

    public ngOnInit() {
        this.setBrand();
        this.setCategories();
        window.scrollTo(0, 0);

        
        // this.brandId = JSON.parse(this._cookieService.get('brandId'))
        // this.categoryId = JSON.parse(this._cookieService.get('categoryId'))
        // console.log(this.filter)
        this.route.params.subscribe(param => {
            // if(this.lvl3Cat != undefined) {
            //     this.filter = {"logic":"and","filters":[{"property":"category.id","operator":"in","values":[{"value":this.lvl3Cat}]}]};
            // } else {
            //     if(this.param == 'additional-category') {
            //         console.log(this.slugAC);
            //         this.filter = {"filters":[{"operator":"equals","property":"slug","values":[{"value":this.slugAC}]}]}
            //     }
            // }
            this.route.queryParams.subscribe(params => {
                this.sort = {"property":"name","direction":"asc"};
                console.log('QPC', params['c']);
                console.log('QPB', params['b']);
                if(params['c'] != '' && params['c'] != undefined) {
                    console.log('category', params['c'] != null)
                    this.filterCategory = params['c'].split(',');
                    this.categoryId = [];
                    this.allProductChecked = false;
                    for (let i = 0; i < this.filterCategory.length; i++) {
                        this.categoryId.push({"value": parseInt(this.filterCategory[i])});
                    }
                }
                if(params['b'] != '' && params['b'] != undefined) {
                    console.log('brands', params['b'] != null)
                    this.filterBrand = params['b'].split(',');
                    this.brandId = [];
                    this.allProductChecked = false;
                    for (let i = 0; i < this.filterBrand.length; i++) {
                        this.brandId.push({"value": parseInt(this.filterBrand[i])});
                    }
                }
                if((params['from'] && params['to']) != (undefined || '' || null)) {
                    console.log('from', params['from'], 'to', params['to'])
                    this.fromPrice = params['from'];
                    this.fromPrice = parseInt(this.fromPrice).toLocaleString('id');
                    this.toPrice = params['to'];
                    this.toPrice = parseInt(this.toPrice).toLocaleString('id');
                }
                if(params['p'] != '' && params['p'] != undefined) {
                    this.p = params['p'];
                } else {
                    this.p = 1;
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
                
                
            this.changeProduct();
            });
        })
        
    }

    changeProduct() {
        /** spinner starts on init */
        this.spinner.show();
        let filter = {"logic":"and","filters":[]};
        
        if(this.filterCategory.length != 0 && this.categoryId != (null || undefined)) {
            filter['filters'].push({"property":"category.id","operator":"in","values":this.categoryId});
        }

        if(this.filterBrand.length != 0 && this.brandId != (null || undefined)) {
            filter['filters'].push({"property":"brand.id","operator":"in","values":this.brandId})
        }

        if((this.fromPrice && this.toPrice) != (undefined || null)) {
            filter['filters'].push({"property":"price","operator":"greater_than_or_equals","values":[{"value":parseInt(this.fromPrice.replace(/\D/g,''))}]},{"property":"price","operator":"less_than_or_equals","values":[{"value":parseInt(this.toPrice.replace(/\D/g,''))}]})
        }

        if(this.param == 'new-in') {
            this.hideFilter = true;
            this.hideSort = true;
            this.itemPerPage = 20;
            let uri = apiDescriptor.url+'users/cms/most_popular';
            this.listProductNew(uri);
        } else if(this.param == 'logam-mulia') {
            this.hideFilter = true;
            this.itemPerPage = 20;
            // for (let i = 0; i < this.categories.length; i++) {
            //     if(this.categories[i].name.toLowerCase() == 'logam mulia') {
            //         filter['filters'].push({"property":"category.id","operator":"in","values":this.categories[i].sub_category[0].id})
            //     }
            // }
            let uri = apiDescriptor.url+'users/products/search?category_id=0&brand_id=0&seller_id=0&limit='+this.itemPerPage+'&offset='+(this.itemPerPage * (this.p - 1))+'&filter='+JSON.stringify(filter)+'&sort=['+JSON.stringify(this.sort)+']'

            this.listProduct(uri);
            // this.listProductLM();
        } else if(this.param == 'additional-category') {
            console.log
            this.itemPerPage = 15;
            filter['filters'].push({"operator":"equals","property":"slug","values":[{"value":this.slugAC}]})
            let uri = apiDescriptor.url+'users/products/search?category_id=0&brand_id=0&seller_id=0&limit='+this.itemPerPage+'&offset='+(this.itemPerPage * (this.p - 1))+'&filter='+JSON.stringify(filter)+'&sort=['+JSON.stringify(this.sort)+']'

            this.listProduct(uri);
            // this.listProductAC();
        } else if(this.param == 'banner') {
            console.log
            this.itemPerPage = 15;
            filter['filters'].push({"operator":"equals","property":"slug","values":[{"value":this.slugAC}]})
            let uri = apiDescriptor.url+'users/products/search?category_id=0&brand_id=0&seller_id=0&limit='+this.itemPerPage+'&offset='+(this.itemPerPage * (this.p - 1))+'&filter='+JSON.stringify(filter)+'&sort=['+JSON.stringify(this.sort)+']'

            this.listProduct(uri);
        } else if(this.param == 'promo') {
            console.log
            this.itemPerPage = 15;
            filter['filters'].push({"operator":"equals","property":"slug","values":[{"value":this.slugAC}]})
            let uri = apiDescriptor.url+'users/products/search?category_id=0&brand_id=0&seller_id=0&limit='+this.itemPerPage+'&offset='+(this.itemPerPage * (this.p - 1))+'&filter='+JSON.stringify(filter)+'&sort=['+JSON.stringify(this.sort)+']'

            this.listProduct(uri);
        } else if(this.param == 'wishlist') {
            this.hideFilter = true;
            this.hideSort = true;
            this.itemPerPage = 20;
        } else if(this.param == 'search') {
            this.itemPerPage = 15;
            filter['filters'].push({"operator":"like","property":"name","values":[{"value":this.searchText}]})
            let uri = apiDescriptor.url+'users/products/search?category_id=0&brand_id=0&seller_id=0&limit='+this.itemPerPage+'&offset='+(this.itemPerPage * (this.p - 1))+'&filter='+JSON.stringify(filter)+'&sort=['+JSON.stringify(this.sort)+']';

            this.listProduct(uri);
            // this.listProductSearch();
        } else {
            this.hideCategoryFilter = true;
            this.itemPerPage = 15;
            filter['filters'].push({"property":"category.id","operator":"in","values":[{"value":this.lvl3Cat}]})
            let uri = apiDescriptor.url+'users/products/search?category_id=0&brand_id=0&seller_id=0&limit='+this.itemPerPage+'&offset='+(this.itemPerPage * (this.p - 1))+'&filter='+JSON.stringify(filter)+'&sort=['+JSON.stringify(this.sort)+']'

            this.listProduct(uri);
        }
        if(this.drp) {
            this.listProductWishlist();
        }
        setTimeout(() => {
            /** spinner ends after 5 seconds */
            this.spinner.hide();
        }, 3000);
    }

    ngAfterViewInit(){
        $("#filter-trigger").click(function(){
            $(".filter-form").fadeIn();
        })

        $(".submit-filter").click(function(){
            $(".filter-form").fadeOut();
        })
        this.route.queryParams.subscribe(params => {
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

    // private getMoreBrand(){
    //     /*this.http.get('https://private-661a08-hokeba.apiary-mock.com/users/product/brand?category_1='+this.category['category_1_id']+'&category_2='+this.category['category_2_id']+'&category_3='+this.category['category_3_id']+'&offset=0&limit=100').subscribe(result2 => {
    //     //this.http.get(apiDescriptor.url+'users/cms/static/'+params['slug']).subscribe(result => {
    //        if (result2.status == 200){
    //            var d = JSON.parse(result2['_body']);
    //            this.brand = d.data;
    //            //console.log(this.brand)
    //        }
    //     },
    //     error2 => {
    //         console.log(error2);
    //     });*/
    // }
    // private goToDetail(slug:String,id:String){
    //     //console.log('gotoDetail',slug);
    //     $('#cart-modal').modal('hide')
    //     window.scrollTo(0, 0)
    //     this.router.navigate(['/product', slug],{ queryParams: {id:id}});
    // }
    
    sorting(type) {
        window.scrollTo(0,0)
        let url = this.router.url;
        let qm = url.indexOf("?");
        console.log(qm)
        if(qm > -1) {
            url = url.slice(0, qm);
        }
        const urlParam = Object.assign({}, this.route.snapshot.queryParams);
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

    private flvl3Cat() {
        return this.lvl3Cat;
    }

    addDeleteFilterBrand(id) {
        this.allProductChecked = false;
        // this.filterCategory.push(id)
        let filterBrand = this.filterBrand.find(category => category == id)
        if(filterBrand) {
            this.filterBrand = this.filterBrand.filter(function(el) {
                return el != id;
            })
            console.log(this.filterBrand)
        } else {
            this.filterBrand.push(id)
            console.log(this.filterBrand)
        }
    }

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
        this.filterBrand = [];
    }

    togglechecked(type, id) {
        if(type == 'category') {
            // console.log(type, id)
            return this.filterCategory.some(function(el) {
                return el == id
            });
        } else if(type == 'brand') {
            // console.log(type, id)
            return this.filterBrand.some(function(el) {
                return el == id
            });
        }
    }
    
    submitFilter() {
        window.scrollTo(0,0);
        // console.log(this.fromPrice+'-'+this.toPrice)
        var slider = $(".js-range-slider").data("ionRangeSlider");
        this.fromPrice = slider.result.from;
        this.toPrice = slider.result.to;

        console.log(this.param)
        if (this.param == 'additional-category') {
            this.router.navigate(['/products/'+this.slugAC], {
                queryParams: {
                    c: this.filterCategory.toString(),
                    b: this.filterBrand.toString(),
                    from: this.fromPrice,
                    to: this.toPrice
                }
            })
        } else if(this.param == 'logam-mulia') {
            this.router.navigate(['/products/'+this.param], {
                queryParams: {
                    c: this.filterCategory.toString(),
                    from: this.fromPrice,
                    to: this.toPrice
                }
            })
        } else if(this.param == 'search') {
            this.router.navigate(['/products/search/'+this.searchText], {
                queryParams: {
                    c: this.filterCategory.toString(),
                    b: this.filterBrand.toString(),
                    from: this.fromPrice,
                    to: this.toPrice
                }
            })
        } else if(this.param == 'promo') {
            this.router.navigate(['/products/'+this.slugAC], {
                queryParams: {
                    c: this.filterCategory.toString(),
                    b: this.filterBrand.toString(),
                    from: this.fromPrice,
                    to: this.toPrice
                }
            })
        } else if(this.param == 'banner') {
            this.router.navigate(['/products/'+this.slugAC], {
                queryParams: {
                    c: this.filterCategory.toString(),
                    b: this.filterBrand.toString(),
                    from: this.fromPrice,
                    to: this.toPrice
                }
            })
        } else {
            this.router.navigate(['/category/'+this.param+'/'+this.lvl3Cat], {
                queryParams: {
                    b: this.filterBrand.toString(),
                    from: this.fromPrice,
                    to: this.toPrice
                }
            })
        }

        // this.router.navigate(['/shop-by-brands/'+this.slug], {
        //     queryParams: {
        //         c: this.filterCategory.toString(),
        //         from: this.fromPrice,
        //         to: this.toPrice
        //     }
        // })

        // if(this.lvl3Cat != undefined) {
        //     this.filter = {"logic":"and","filters":[{"property":"category.id","operator":"in","values":[{"value":this.lvl3Cat}]}]}
        // } else {
        //     if(this.param == 'additional-category') {
        //         this.filter = {"filters":[{"operator":"equals","property":"slug","values":[{"value":this.slugAC}]}]}
        //     }
        // }

        // if(this.allProductChecked) {
        //     if(this.lvl3Cat != undefined) {
        //         this.filter = {"logic":"and","filters":[{"property":"category.id","operator":"in","values":[{"value":this.lvl3Cat}]}]}
        //     } else {
        //         if(this.param == 'additional-category') {
        //             this.filter = {"filters":[{"operator":"equals","property":"slug","values":[{"value":this.slugAC}]}]}
        //         }
        //     }
        //     this.brandId = undefined;
        // } else {
        //     if(this.brandId != undefined) {
        //         this.filter['filters'].push({"property":"brand.id","operator":"in","values":this.brandId});
        //     }
        // }
        // if(this.param != undefined) {
        //     if(this.categoryId != undefined) {
        //         this.filter['filters'].push({"property":"category.id","operator":"in","values":this.categoryId});
        //     } else {
        //         if(this.param == 'additional-category') {
        //             this.filter = {"filters":[{"operator":"equals","property":"slug","values":[{"value":this.slugAC}]}]}
        //         }
        //     }
        // }

        // this.filter['filters'].push({"property":"price","operator":"greater_than_or_equals","values":[{"value":this.fromPrice}]},
        // {"property":"price","operator":"less_than_or_equals","values":[{"value":this.toPrice}]});

        // // console.log(this.filter['filters'])
        // this.changeProduct();
    }

    private listProductNew(uri) {
        // let urina = apiDescriptor.url+'users/cms/most_popular';
        // let urina = apiDescriptor.url+'users/products/search?category_id=0&brand_id=0&seller_id=0&limit=100&offset=0&filter=&sort=['+JSON.stringify(this.sort)+']'
        this.http.get(uri).subscribe(result2 => {
            if (result2.status == 200){
                var d = JSON.parse(result2['_body']);
                if (d.data.length == 0){
                    this.isEmpty = true
                } else {
                    this.isEmpty = false
                    var pro = []
                    this.product = []
                    // var idx = 0;
                    for (var i=0;i<d.data.length;i++){
                        console.log(d.data)
                        var obj = {}
                        obj['image_main'] = d.data[i]['image_src'];
                        obj['num_of_order'] = d.data[i]['product_id'].num_of_order
                        obj['num_of_review'] = d.data[i]['product_id'].num_of_review
                        obj['price'] = d.data[i]['product_id'].price
                        obj['price_discount'] = d.data[i]['product_id'].price_discount
                        obj['product_id'] = d.data[i]['product_id'].id
                        obj['product_slug'] = d.data[i]['product_id'].slug
                        obj['product_name'] = d.data[i]['product_id'].name
                        obj['seller_name'] = d.data[i]['product_id'].seller.seller_name
                        obj['currency'] = d.data[i]['product_id'].currency
                        obj['discount'] = d.data[i]['product_id'].discount
                        if (d.data[i]['product_id'].discount_type=='0'){
                            obj['pDisplay'] = d.data[i]['product_id'].price
                            obj['pType'] = false;
                        }
                        else {
                            obj['pDisplay'] = d.data[i]['product_id'].price_display
                            obj['pBefore'] = d.data[i]['product_id'].price
                            obj['pType'] = true;
                            if (d.data[i]['product_id'].discount_type==1){
                                obj['pDType'] = '';
                            }
                            else {
                                obj['pDType'] = '%';
                            }
     
                        }
                        if(d.data[i]['product_id'].discount>0){
                            obj['is_discount'] = true;
                        }
                        else {
                            obj['is_discount'] = false;
                        }
                        
                        pro.push(obj);
                        this.product.push(obj)
                        console.log('productlist',obj)
                    }

                }
    //            this.setCarousel();
            }

        },
        error2 => {
            console.log(error2);
        });
    }
    
    private listProductLM() {
        setTimeout(() => {
            // console.log('logam mulia', this.categories)
            let filterLM;
            for (let i = 0; i < this.categories.length; i++) {
                if(this.categories[i].name.toLowerCase() == 'logam mulia') {
                    filterLM = {"logic":"and","filters":[{"property":"category.id","operator":"in","values":[{"value":this.categories[i].sub_category[0].id}]}]}
                }
            }
    
            let urina = apiDescriptor.url+'users/products/search?category_id=0&brand_id=0&seller_id=0&offset=0&filter='+JSON.stringify(filterLM)+'&sort=['+JSON.stringify(this.sort)+']'
            this.http.get(urina).subscribe(result2 => {
                if (result2.status == 200){
                    var d = JSON.parse(result2['_body']);
                    // console.log(d.data.length);
                    if (d.data.length == 0){
                        this.isEmpty = true
                    } else {
                        this.isEmpty = false
                        var pro = []
                        this.product = []
                        var idx = 0;
                        for (var i=0;i<d.data.result.length;i++){
                            var obj = {}
                            obj['condition'] = 'New';
                            obj['image_main'] = d.data.result[i].image_url;
                            //obj['image_thumbnail'] = [d.data.result[i].image_url];
                            obj['image_thumbnail'] = [];
                            if (d.data.result[i].product_images.length>0){
                                for (var j=0;j<d.data.result[i].product_images.length;j++){
                                    if (d.data.result[i].product_images[j].full_image_url.length>0){
                                     obj['image_thumbnail'].push(d.data.result[i].product_images[j].full_image_url)
                                    }
         
                                }
                            }
                            else obj['image_thumbnail'] = [d.data.result[i].image_url];
                            obj['image_secondary'] = d.data.result[i].product_images[1].full_image_url;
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
    
                   }
                //    console.log('productlist',this.product)
        //            this.setCarousel();
               }
    
            },
            error2 => {
                console.log(error2);
            });
        }, 1000);
    }

    private listProduct(uri){
        window.scrollTo(0, 0);
        // let urina;
        // urina = apiDescriptor.url+'users/products/search?category_id='+this.flvl3Cat()+'&brand_id=0&seller_id=0&offset=0&filter='+JSON.stringify(this.filter)+'&sort=['+JSON.stringify(this.sort)+']';
        // console.log(urina)
        this.http.get(uri).subscribe(result2 => {
           if (result2.status == 200){
               var d = JSON.parse(result2['_body']);
               this.totalProduct = d.meta.total;
            //    console.log(d.data);
               if (d.data.result.length==0){
                   this.isEmpty = true
               }
               else {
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
                   obj['image_secondary'] = d.data.result[i].product_images[1].full_image_url;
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
                   obj['total_stock'] = d.data.result[i].total_stock;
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
            //    console.log('productlist',this.product)
           }

        },
        error2 => {
            console.log(error2);
        });
    }

    private listProductSearch(){
        window.scrollTo(0, 0);
        let urina;
        if(this.filter == undefined) {
            this.filter = {"filters":[{"operator":"like","property":"name","values":[{"value":this.searchText}]}]}
        } else {
            console.log(this.filter['filters'][0].values[0].value)
            this.filter['filters'][0].values[0].value = this.searchText;
            console.log(this.filter['filters'].values.value)
        }
        urina = apiDescriptor.url+'users/products/search?category_id=0&brand_id=0&seller_id=0&offset=0&filter='+JSON.stringify(this.filter)+'&sort=['+JSON.stringify(this.sort)+']';
        // console.log(urina)
        this.http.get(urina).subscribe(result2 => {
           if (result2.status == 200){
               var d = JSON.parse(result2['_body']);
            //    console.log(d.data);
               if (d.data.result.length==0){
                   this.isEmpty = true
               }
               else {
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
                   obj['image_secondary'] = d.data.result[i].product_images[1].full_image_url;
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
            //    console.log('productlist',this.product)
           }

        },
        error2 => {
            console.log(error2);
        });
    }

    private listProductAC(){
        window.scrollTo(0, 0);
        let urina;
        urina = apiDescriptor.url+'users/products/search?category_id=0&brand_id=0&seller_id=0&offset=0&filter='+JSON.stringify(this.filter)+'&sort=['+JSON.stringify(this.sort)+']';
        // console.log(urina)
        this.http.get(urina).subscribe(result2 => {
           if (result2.status == 200){
               var d = JSON.parse(result2['_body']);
            //    console.log(d.data);
               if (d.data.result.length==0){
                   this.isEmpty = true
               }
               else {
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
                   obj['image_secondary'] = d.data.result[i].product_images[1].full_image_url;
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
            //    console.log('productlist',this.product)
           }

        },
        error2 => {
            console.log(error2);
        });
    }

    private listProductWishlist(){
        window.scrollTo(0, 0);
        let urina = apiDescriptor.url+'users/products/wishlist/get';
        // console.log(urina)
        this.http.get(urina).subscribe(result2 => {
           if (result2.status == 200){
               var d = JSON.parse(result2['_body']);
               this.totalProductWishlist = d.meta.total;
               console.log('met.total', d.meta.total);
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
                   if(this.param == 'wishlist') {
                       obj['condition'] = 'New';
                       obj['image_main'] = d.data[i].image_url;
                       obj['image_thumbnail'] = [];
                       if (d.data[i].product_images.length>0){
                           for (var j=0;j<d.data[i].product_images.length;j++){
                               if (d.data[i].product_images[j].full_image_url.length>0){
                                obj['image_thumbnail'].push(d.data[i].product_images[j].full_image_url)
                               }
    
                           }
                       }
                       else obj['image_thumbnail'] = [d.data[i].image_url];
                       obj['image_secondary'] = d.data[i].product_images[1].full_image_url;
                       obj['num_of_feedback'] = d.data[i].count_rating;
                       obj['num_of_order'] = d.data[i].num_of_order;
                       obj['num_of_review'] = d.data[i].count_rating;
                       obj['price'] = d.data[i].price;
                       obj['price_discount'] = d.data[i].discount;
                       obj['product_id'] = d.data[i].id;
                       obj['product_code'] = d.data[i].product_code;
                       obj['product_slug'] = d.data[i].slug;
                       obj['product_name'] = d.data[i].name;
                       obj['rating'] = d.data[i].average_rating;
                       obj['seller_id'] = d.data[i].seller.id;
                       obj['seller_name'] = d.data[i].seller.name;
                       obj['brand_name'] = d.data[i].brand_name;
                       obj['shipping_type'] = '1';
                       obj['seller_reputation'] = d.data[i].seller.rating;
                       obj['currency'] = d.data[i].currency;
                       obj['sr'] = [0,1,2]
                       obj['discount'] = d.data[i].discount;
                       if (d.data[i]['discount_type']=='0'){
                           obj['pDisplay'] = d.data[i]['price']
                           obj['pType'] = false;
                       }
                       else {
                           obj['pDisplay'] = d.data[i]['price_display']
                           obj['pBefore'] = d.data[i]['price']
                           obj['pType'] = true;
                           if (d.data[i]['discount_type']==1){
                               obj['pDType'] = '';
                           }
                           else obj['pDType'] = '%';
    
                       }
                       if(d.data[i].discount>0){
                           obj['is_discount'] = true
                       }
                       else obj['is_discount'] = false
                       pro.push(obj);
                       this.product.push(obj)
    
                       for (var j=0;j<this.product[i]['image_thumbnail'].length;j++){
                           this.product[i]['image_thumbnail'][j] = {idx:idx,image:this.product[i]['image_thumbnail'][j],cl:(j==0?'active':'')}
                           idx++;
                       }
                    } else {
                        obj['product_id'] = d.data[i].id;
                        pro.push(obj);
                        this.wishlist.push(obj);
                   }
               }
            //    console.log('productlist',this.product)
            //    console.log('wishlist',this.wishlist)
           }

        },
        error2 => {
            console.log(error2);
        });
    }

    

    // private submitReview(){
    //     var par = {
    //         "title": this.reviewForm['title'],
    //         "comment": this.reviewForm['description'],
    //         "rating": $('#write-product-review').rateYo('rating'),
    //         "product_id": this.productData['id']
    //     }
    //     this.http.post(apiDescriptor.url+'users/products/reviews',par).subscribe(result => {
    //        if (result.status == 200){
    //            this.toasterService.pop('success', 'Review Sent', 'Your Rating will be review by Admin');
    //        }
    //     },
    //     error2 => {
    //         console.log(error2);
    //     });
    // }
}
