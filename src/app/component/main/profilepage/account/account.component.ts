import {
  Component,
  OnInit,OnDestroy
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../globals';
import { HttpClient } from '../../../../../services/http-client';
import { Router,ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs/Subscription';
import { AuthService } from '../../../../../services/auth';

declare var require:(any);

@Component({
  selector: 'my-account',
  template: require('./account.view.html'),
})
export class AccountComponent implements OnInit {
    private user: Object = {};
    private sPrimaryAddress: Object = {};
    private sAltAddress: any[] = [];
    private bPrimaryAddress: Object = {};
    private bAltAddress: any[] = [];
    private order: any[] = [];
    private accessToken: string = undefined;
    private subscription: Subscription;
    constructor(private http: HttpClient,private au: AuthService,private router: Router) {
        this.subscription = this.au.auth().subscribe(message => {
            if(message) {
                this.accessToken = message['access_token'];
                this.setData();
            }
            else {
                this.accessToken = undefined;
                this.router.navigateByUrl('');
            }
        });
    }

    public ngOnInit() {
        window.scrollTo(0, 0);
        this.au.checkCredential();
    }
    ngOnDestroy() {
        this.subscription.unsubscribe();
     }
    private setData(){
        this.http.get(apiDescriptor.url+'users/profile/myaccount').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.user = d.data;
            }
        });
        this.http.get(apiDescriptor.url+'users/order/lists?limit=10&offset=0').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.order = d.data;
                for (var i=0;i<this.order.length;i++){
                    var x = this.order[i].order_date.split('T')[0]
                    this.order[i]['dt'] = x.split('-')[2] + '/' + x.split('-')[1] + '/' + x.split('-')[0]

                }
            }
        });
        this.http.get(apiDescriptor.url+'users/profile/address/1').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.sPrimaryAddress = {
                    "id": "0",
                    "ds": "p-0",
                    "name": "",
                    "type": null,
                    "phone": "",
                    "address": "",
                    "province": "",
                    "city": "",
                    "primary": false,
                    "postal_code": "",
                    "is_primary": false
                };
                this.sAltAddress = [];
                for (var i=0;i<d.data.length;i++){
                    if (d.data[i].is_primary==true){
                        d.data[i]['ds'] = 'p-'+d.data[i].id
                        this.sPrimaryAddress = d.data[i];
                    }
                }
                /*for (var i=0;i<d.data.length;i++){
                    if (d.data[i].primary==true){
                        this.sPrimaryAddress = d.data[i];
                    }
                    else {
                        this.sAltAddress.push(d.data[i]);
                    }
                }*/
            }
        });
        this.http.get(apiDescriptor.url+'users/profile/address/2').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.bPrimaryAddress = {
                    "id": '00',
                    "ds": 'p-00',
                    "name": "",
                    "type": null,
                    "phone": "",
                    "address": "",
                    "province": "",
                    "city": "",
                    "primary": false,
                    "postal_code": "",
                    "is_primary": false
                };
                this.bAltAddress = [];
                for (var i=0;i<d.data.length;i++){
                    if (d.data[i].is_primary==true){
                        d.data[i]['ds'] = 'p-'+d.data[i].id
                        this.bPrimaryAddress = d.data[i];
                    }
                }
                /*for (var i=0;i<d.data.length;i++){
                    if (d.data[i].primary==true){
                        this.bPrimaryAddress = d.data[i];
                    }
                    else {
                        this.bAltAddress.push(d.data[i]);
                    }
                }*/
            }
        });
    }
}
