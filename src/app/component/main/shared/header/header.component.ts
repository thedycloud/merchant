import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs/Subscription';
import { CartService } from '../../../../../services/cart-service';
import { CookieService } from 'angular2-cookie/core';
import { HttpClient } from '../../../../../services/http-client';
import { AuthService } from '../../../../../services/auth';
import { apiDescriptor } from '../../../../globals';


declare var require:(any);
declare var $:(any);

@Component({
    selector: 'header',
    template: require('./header.component.html'),
    styleUrls: ['./header.component.css']
})

export class HeaderComponent implements OnInit {
    
    private cartCount: number = 0;
    public searchText: string = '';
    subscription: Subscription;
    subscriptionCart: Subscription;
    drp: boolean = false;
    private user;
    private cart;
    private wishlist;
    private category: any[];
    private adtCategory: any[];
    private countHome = 'false';
    products: any[] = [];
    showSlickButton: Boolean = true;


    constructor(public au: AuthService, private router:Router, private cs:CartService, private _cookieService:CookieService,private http: HttpClient) {
        if (this._cookieService.get('countHome')){
            if (this._cookieService.get('countHome') == 'true'){
                this.countHome = 'true';
            }
        }
        this.subscription = this.au.auth().subscribe(message => {
            if (message){
                if (!message.error){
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
            }
        });
        this.subscriptionCart = this.cs.sub().subscribe( message=>{
            this.cartCount = message.length;
            console.log('cart', message)
        });
        // this.http.get(apiDescriptor.url+'users/cms/categories').subscribe(result => {
        //     if (result.status == 200){
        //         var d = JSON.parse(result['_body']);
        //         this.category = d.data;
        //     }
        // });
        this.http.get(apiDescriptor.url+'users/cms/additional_category').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                console.log(d.data)
                this.adtCategory = d.data;
            }
        });
    }
    

    countCart(){
        this.cart = JSON.parse(localStorage.getItem('Bag')); 
        if(this.cart != null){
            if(this.cart.length > 0){
                $('#cartCount').prop('hidden', false);
                $('#cartCount').html(this.cart.length);
            } else if (this.cart.length > 99){
                $('#cartCount').prop('hidden', false);
                $('#cartCount').html('99+');
            }
             else {
                $('#cartCount').prop('hidden', true);
            }
        } else {
            $('#cartCount').prop('hidden', true);
        }
    }
    countWishlist(){
        $('#wishlistCount').prop('hidden', true);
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
                        console.log(this.wishlist);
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


    ngOnInit() {
        console.log(this.adtCategory);
        
    }

    private searchProduct(par){
        if (par.charCode==13){
            this.router.navigate(['/product-list', 'search_'+this.searchText]);
        }
        else {
            var a = {"filters": [{
                  "operator": "like",
                  "property": "name",
                  "values": [
                    {
                      "value": this.searchText
                    }
                  ]
              }]}
            this.http.get(apiDescriptor.url+'users/products/search?category_id=0&brand_id=0&seller_id=0&limit=100&offset=0&filter='+JSON.stringify(a)+'&sort').subscribe(result => {
                if (result.status == 200){
                    var d = JSON.parse(result['_body']);
                }
            });
        }
    }
    
    ngOnDestroy() {
        // unsubscribe to ensure no memory leaks
        this.subscription.unsubscribe();
        this.subscriptionCart.unsubscribe();
    }

    ngAfterViewInit() {
        this.countCart();
        this.countWishlist();
        let $navbar = $('header');
        let navPos = $navbar.offset().top + 100;
        $(window).scroll(function() {
            let scrollPos = $(this).scrollTop();
            if(scrollPos >= navPos) {
                $navbar.addClass('fixed');
            } else {
                $navbar.removeClass('fixed');
            }
        })
        $('#prev').click(function (e){
            e.preventDefault();
            $('.menu-slider').slick('slickPrev');
        });
        $('#next').click(function (e){
            e.preventDefault();
            $('.menu-slider').slick('slickNext');
        });
        // setTimeout(() => {
        //     this.showSlickButton = !this.showSlickButton;
        // }, 3000);
        setTimeout(() => {
            $('.menu-slider').slick({
           infinite: true,
           speed: 300,
           slidesToShow: 1,
           centerMode: false,
           variableWidth: true,
           arrows: false
         });
       }, 1500);

        $('[data-toggle="slide-collapse"]').on('click', function() {
            var $navMenuCont = $($(this).data('target'));
            $navMenuCont.animate({
              'width': 'toggle'
            }, 350);
            $(".menu-overlay").fadeIn(500);

          });
          $(".menu-overlay").click(function(event) {
            $(".navbar-toggle").trigger("click");
            $(".menu-overlay").fadeOut(500);
          });
    }

    fastSearch(event) {
        console.log(event.target.value);
        let fast_search = [];
        this.http.get(apiDescriptor.url+'users/products/fast_search?query='+this.searchText+'&offset=0&limit=5').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                console.log()
                for (var i=0;i<d.data.length;i++){
                    var obj = {}
                    obj['image_main'] = d.data[i].image_url;
                    obj['product_id'] = d.data[i].id;
                    obj['product_slug'] = d.data[i].slug;
                    obj['product_name'] = d.data[i].name;
                    fast_search.push(obj)
                }
            }
        });
        $("#autocomplete").autocomplete({
            source: fast_search
        })
    }

    search(event) {
        if(event.keyCode == 13) {
            this.router.navigate(['/products/search/'+this.searchText]);
            console.log(this.searchText)
        }
    }

}