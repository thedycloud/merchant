import {
  Component,
  OnInit,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { HttpClient } from '../../../../../services/http-client';
import { CartService } from '../../../../../services/cart-service';
import { Subscription } from 'rxjs/Subscription';
import {ToasterContainerComponent, ToasterService} from 'angular2-toaster';
declare var require:(any);
declare var $:(any);

@Component({
  selector: 'my-wallet',
  template: require('./wallet.view.html'),
  providers: [ToasterService]
})
export class WalletComponent implements OnInit {
    private voucher:any[] = [];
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
        toasterService: ToasterService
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
      this.listVoucher();
  }
  private listVoucher(){
      this.http.get(apiDescriptor.url+'users/cms/vouchers').subscribe(result2 => {
          if (result2.status == 200){
              var d = JSON.parse(result2['_body']);
              this.voucher = d.data;
          }
      });
  }


}
