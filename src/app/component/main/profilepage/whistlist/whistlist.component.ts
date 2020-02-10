import {
  Component,
  OnInit,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { HttpClient } from '../../../../../services/http-client';
import { CartService } from '../../../../../services/cart-service';
import { Subscription } from 'rxjs/Subscription';
import {ToasterContainerComponent, ToasterService} from 'angular2-toaster';
import { Router,ActivatedRoute } from '@angular/router';
declare var require:(any);
declare var $:(any);

@Component({
  selector: 'my-whistlist',
  template: require('./whistlist.view.html'),
  providers: [ToasterService]
})
export class WhistlistComponent implements OnInit {
    private whistlist:any[] = [];
    private isEmpty: Boolean = false;
    private totalWhistlist: Number = 0;
    subscriptionCart: Subscription;
    private cartCount:number = 0;
    private cartAmount:number = 0;
    private cartDetail:any[] = [];
    private productData: Object = {};
    private toasterService: ToasterService;


    constructor(
        private http: HttpClient,
        private cartSvc: CartService,
        toasterService: ToasterService,
        private router: Router
        ) {
            this.toasterService = toasterService;
            this.subscriptionCart = this.cartSvc.sub().subscribe( message=>{
                this.cartCount = message.length;
                this.cartAmount = 0;
                this.cartDetail = [];
                for (var i=0;i<message.length;i++){
                    this.cartAmount += parseInt(message[i].price);
                    this.cartDetail.push(message[i])
                }
            })

        }

  public ngOnInit() {
      window.scrollTo(0, 0);
      this.listWhistlist();
  }
  private listWhistlist(){
      this.http.get(apiDescriptor.url+'users/products/wishlist/get').subscribe(result2 => {
          if (result2.status == 200){
              var d = JSON.parse(result2['_body']);
              this.whistlist = d.data;
              this.totalWhistlist = this.whistlist.length;
              if (this.whistlist.length==0){
                  this.isEmpty = true;
              }
              else {
                  for(var i=0;i<this.whistlist.length;i++){
                      this.whistlist[i]['isInCart'] = false
                  }
                  this.compareCart();
                  this.isEmpty = false;
              }
          }
      });
  }
  private compareCart(){
      for(var i=0;i<this.whistlist.length;i++){
          this.whistlist[i]['isInCart'] = this.cartSvc.checkCart(this.whistlist[i]['id'])
      }

  }
  private addToCart(ids){
      //this.cartSvc.putCarts(this._ids,'1',this.productData['price'],this.productData['seller'].id,this.productData['seller'].type);
      var obj = {}
      this.productData = {}
      for(var i=0;i<this.whistlist.length;i++){
          if(ids == this.whistlist[i].id){
              obj = {
                  p_id:this.whistlist[i].id,
                  p_name: this.whistlist[i].name,
                  p_cur: this.whistlist[i].currency,
                  p_img: this.whistlist[i].image_url,
                  qty:1,
                  price:this.whistlist[i].price,
                  s_id:this.whistlist[i].seller['id'],
                  s_type:this.whistlist[i].seller['type']
              }
              this.productData = {
                  name:this.whistlist[i].name,
                  image_url: this.whistlist[i].image_url,
                  currency:this.whistlist[i].currency,
                  pDisplay:this.whistlist[i].price
              }
          }
      }

      this.cartSvc.putCarts(obj);
      $('#cart-modal').modal('show');
      this.compareCart();

  }
  private addAllToCart(){
      var obj = {}
      this.productData = {}
      var cart = this.cartSvc.loadCart();
      for(var i=0;i<this.whistlist.length;i++){
          var stat = false;
          for (var j=0;j<cart.length;j++){
              if (this.whistlist[i].id == cart[j].p_id){
                  stat = true;
              }
          }
          if (stat == false){
              obj = {
                  p_id:this.whistlist[i].id,
                  p_name: this.whistlist[i].name,
                  p_cur: this.whistlist[i].currency,
                  p_img: this.whistlist[i].image_url,
                  qty:1,
                  price:this.whistlist[i].price,
                  s_id:this.whistlist[i].seller['id'],
                  s_type:this.whistlist[i].seller['type']
              }
              this.cartSvc.putCarts(obj);
          }

      }
      this.toasterService.pop('success', 'Add to Cart', 'All Item has been added to your Cart');
      this.compareCart();
  }
  private removeWhistlist(ids){
      this.http.delete(apiDescriptor.url+'users/products/wishlist/'+ids).subscribe(result2 => {
          if (result2.status == 200){
              this.toasterService.pop('success', 'Remove from Whistlist', 'This Product has been removed from your Whistlist');
              this.listWhistlist();
          }
      });
  }
  private goToCheckOut(){
      this.router.navigate(['/checkout']);
      $('#cart-modal').modal('hide')
  }

}
