import {Injectable,OnInit} from "@angular/core";
import { Observable } from 'rxjs';
import { Subject } from 'rxjs/Subject';
import { HttpClient } from './http-client';
import {CookieService} from 'angular2-cookie/core';
//import { Cart } from '../model/cart';
@Injectable()
export class CartService implements OnInit{
    private subject = new Subject<any>();
    private token: string = '';
    carts: any[] = [];
    constructor(private _cookieService:CookieService) {
        this.subject.next();
    }
    public ngOnInit() {
        //console.log('Initial Auth Service', this._cookieService.get('access_token'));
        this.checkCredential();
    }
    checkCredential(){
        if(this._cookieService.get('hokeba_cart') && this._cookieService.get('hokeba_cart').length>0){
            var tmp = this._cookieService.get('hokeba_cart').split('|');
            var tmp2 = [];
            for (var i=0;i<tmp.length;i++){
                tmp2.push(JSON.parse(tmp[i]))
                /*tmp2.push({
                    product_id:tmp[i].split(';')[0],
                    qty:tmp[i].split(';')[1],
                    amount:tmp[i].split(';')[2]
                })*/
            }
            this.carts = tmp2;
            this.subject.next(tmp2);

        }
        else {
            this.subject.next([]);

        }
    }
    loadCart(){
        if(this._cookieService.get('hokeba_cart') && this._cookieService.get('hokeba_cart').length>0){
            var tmp = this._cookieService.get('hokeba_cart').split('|');
            var tmp2 = [];
            for (var i=0;i<tmp.length;i++){
                tmp2.push(JSON.parse(tmp[i]))
                /*tmp2.push({
                    product_id:tmp[i].split(';')[0],
                    qty:tmp[i].split(';')[1],
                    amount:tmp[i].split(';')[2]
                })*/
            }
            return tmp2;

        }
        else {
            return []

        }
    }
    putCarts(obj:any){
        //this.carts.push({product_id:id,qty:qty,amount:amount});
        var a = {}
        a = obj;
        this.carts.push(a);
        this.subject.next(this.carts);
        if(this._cookieService.get('hokeba_cart') && this._cookieService.get('hokeba_cart').length>0){
            var tmp = this._cookieService.get('hokeba_cart').split('|');
            tmp.push(JSON.stringify(a));
            this._cookieService.put('hokeba_cart',tmp.join('|'))
        }
        else {
            this._cookieService.put('hokeba_cart',JSON.stringify(a));
        }

    }
    checkCart(id:string){
        var stat = false;
        for(var i=0;i<this.carts.length;i++){
            if (this.carts[i].p_id == id){
                stat = true;
            }
        }
        return stat;
    }
    addQty(id:string){
        //console.log('addQty',this.carts)
        for(var i=0;i<this.carts.length;i++){
            if (this.carts[i].p_id == id){
                //console.log('ketemu')
                this.carts[i].qty++;
            }
        }
        this.rebuildCookieFromCart();
    }
    remQty(id:string){
        for(var i=0;i<this.carts.length;i++){
            if (this.carts[i].p_id == id){
                if (this.carts[i].qty>1) this.carts[i].qty--;
            }
        }
        this.rebuildCookieFromCart();
    }
    rebuildCookieFromCart(){
        var tmp = [];

        for(var i=0;i<this.carts.length;i++){
            tmp.push(JSON.stringify(this.carts[i]));
        }
        //console.log('rebuildCookieFromCart',tmp.join('|'))
        this._cookieService.put('hokeba_cart',tmp.join('|'));
    }
    removeCart(id:string){
        var a = [];
        for(var i=0;i<this.carts.length;i++){
            if (this.carts[i].p_id != id){
                a.push(this.carts[i])
            }
        }
        this.carts = a;
        this.rebuildCookieFromCart();
    }

    sub(): Observable<any> {
        return this.subject.asObservable();
    }

    setCookie(par:any) {
        // save credential to cookie
        for (var key in par){
            this._cookieService['put'](key,par[key]);
        }
    }
    getCookie() {
        // check cookie, set this.subject

    }
    getToken() {
        // check cookie, set this.subject
        return this.token;

    }
    removeCookie(){
        this.carts = [];
        this._cookieService['remove']('hokeba_cart');

    }
}
