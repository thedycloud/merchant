import {
  Component,
  OnInit,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { HttpClient } from '../../../../../services/http-client';
import {ToasterService} from 'angular2-toaster';

/*
 * We're loading this component asynchronously
 * We are using some magic with es6-promise-loader that will wrap the module with a Promise
 * see https://github.com/gdi2290/es6-promise-loader for more info
 */

declare var require:(any);

@Component({
  selector: 'address-book',
  template: require('./address.view.html'),
  providers: [ToasterService]
})
export class AddressComponent implements OnInit {
    private sPrimaryAddress: Object = {};
    private sAltAddress: any[] = [];
    private sAltAddress2: any[] = [];
    private bPrimaryAddress: Object = {};
    private bAltAddress: any[] = [];
    private toasterService: ToasterService;
    constructor(private http: HttpClient,toasterService: ToasterService) {
        this.toasterService = toasterService;
    }

    public ngOnInit() {
        window.scrollTo(0, 0);
        this.getData();
    }
    private getData(){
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
                this.sAltAddress2 = [];
                for (var i=0;i<d.data.length;i++){
                    if (d.data[i].is_primary==true){
                        d.data[i]['ds'] = 'p-'+d.data[i].id
                        this.sPrimaryAddress = d.data[i];
                    }
                    else {
                        d.data[i]['ds'] = 'a-'+d.data[i].id
                        if (d.data[i].type==1) this.sAltAddress.push(d.data[i]);
                        else this.sAltAddress2.push(d.data[i]);
                    }
                }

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
                    else {
                        d.data[i]['ds'] = 'a-'+d.data[i].id
                        this.bAltAddress.push(d.data[i]);
                    }
                }
            }
        });
    }
    private deleteAddr(ids){
        this.http.delete(apiDescriptor.url+'users/profile/address/'+ids).subscribe(result => {
            if (result.status == 200){
                this.toasterService.pop('success', 'Address Removed', 'You have successfully remove address');
                this.getData();
            }
        });

    }
    private setAsPrimary(ids){
        this.http.patch(apiDescriptor.url+'users/profile/setPrimaryAddress/'+ids, {}).subscribe(result => {
            if (result.status == 200){
                this.toasterService.pop('success', 'Message', 'You have successfully set Primary Address');
                this.getData();
            }
        });

    }

}
