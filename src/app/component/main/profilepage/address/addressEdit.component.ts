import {
  Component,
  OnInit,
} from '@angular/core';
import { Router,ActivatedRoute } from '@angular/router';

import { defaultLang,apiDescriptor } from '../../../../globals';
import { HttpClient } from '../../../../../services/http-client';
import {ToasterService} from 'angular2-toaster';

declare var require:(any);

@Component({
  selector: 'address-book-edit',
  template: require('./addressEdit.view.html'),
  providers: [ToasterService]
})
export class AddressEditComponent implements OnInit {
    private toasterService: ToasterService;
    private sub: any;
    private fullName:string = '';
    private address:string = '';
    private phoneNumber:string = '';
    /*private region:Object = {};
    private province:Object = {};
    private city:Object = {};
    private village:Object = {};*/
    private region:string = '';
    private province:string = '';
    private city:string = '';
    private village:string = '';
    private township:string = '';
    private arrRegion:any[] = [];
    private arrProvince:any[] = [];
    private arrCity:any[] = [];
    private arrVillage:any[] = [];
    private arrTownship:any[] = [];
    private stat:string = 'new';
    private is_primary:Boolean = true;
    private detailAddress:Object = {};

    constructor(private http: HttpClient,private route: ActivatedRoute,toasterService: ToasterService,private router: Router) {
        this.toasterService = toasterService;
    }

    public ngOnInit() {
        window.scrollTo(0,0);
        this.sub = this.route.params.subscribe(params => {
            if (params['id'].split('-')[0]=='p') this.is_primary = true
            else this.is_primary = false;

            if (params['id'].split('-')[1]=='0' || params['id'].split('-')[1]=='00'){
                this.stat = 'new'+params['id'].split('-')[1];
            }
            else {
                this.stat = params['id'].split('-')[1]
                this.http.get(apiDescriptor.url+'users/profile/address_detail/'+params['id'].split('-')[1]).subscribe(result => {
                    this.detailAddress = {};
                    if (result.status == 200){
                        var d = JSON.parse(result['_body']);
                        this.detailAddress = d.data;
                        this.fullName = this.detailAddress['name'];
                        this.address = this.detailAddress['address'];
                        this.phoneNumber = this.detailAddress['phone'];
                        //this.region = {id:this.detailAddress['region_id'],name:this.detailAddress['regions']};
                        //this.province = {id:this.detailAddress['province_id'],name:this.detailAddress['province']};
                        //this.city = {id:this.detailAddress['city_id'],name:this.detailAddress['city']};
                        //this.village = {id:this.detailAddress['vilage_id'],name:this.detailAddress['vilages']};
                        this.region = this.detailAddress['region_id'];
                        this.province = this.detailAddress['province_id'];
                        this.city = this.detailAddress['city_id'];
                        this.village = this.detailAddress['vilage_id'];
                        this.township = this.detailAddress['city_id'];
                        //this.setTownship(this.detailAddress['city_id']);
                        //this.setProvince(this.detailAddress['region_id'])
                        //this.setCity(this.detailAddress['province_id'])
                        //this.setVillage(this.detailAddress['city_id'])
                    }
                });
            };

        });
        this.http.get(apiDescriptor.url+'users/cms/state/region').subscribe(result => {
            this.arrRegion = [];
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.arrRegion = d.data;
            }
        });
        this.arrTownship = []
        this.http.get(apiDescriptor.url+'users/cms/state/cities').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.arrTownship = d.data;
            }
        });

    }

    private setProvince(a:Object){
        this.arrProvince = []
        this.http.get(apiDescriptor.url+'users/cms/state/province/'+this.region).subscribe(result => {
            this.arrProvince = [];
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.arrProvince = d.data;

            }
        });
    }

    private setCity(a:Object){
        this.arrCity = []
        this.http.get(apiDescriptor.url+'users/cms/state/city/'+this.province).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.arrCity = d.data;
            }
        });
    }
    private setVillage(a:Object){
        this.arrVillage = []
        this.http.get(apiDescriptor.url+'users/cms/state/village/'+this.city).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.arrVillage = d.data;
            }
        });
    }
    private setTownship(a:Object){
        this.arrTownship = []
        this.http.get(apiDescriptor.url+'users/cms/state/city/'+this.province).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.arrTownship = d.data;
            }
        });
    }
    private saveAddress(){
        /*var body = {
          "type": 1,
          "address": "Alamat jalan",
          "city": 30,
          "province": 6,
          "phone": "08123123123",
          "regions": 0,
          "villages": 0,
          "name": "Nama siapa",
          "is_primary": true,
          "postal_code": "1236"
      }*/

        if (this.stat.indexOf('new')>-1){
            var body = {
              "type": (this.stat=='new0'?1:2),
              "address": this.address,
              //"city": this.city,
              "city": this.township,
              "province": this.province,
              "regions": this.region,
              "villages": this.village,
              "phone": this.phoneNumber,
              "name": this.fullName,
              "is_primary": true,
              "postal_code": ""
            }
            this.http.post(apiDescriptor.url+'users/profile/address',body).subscribe(result => {
                if (result.status == 200){
                    var d = JSON.parse(result['_body']);
                    this.toasterService.pop('success', 'Address Added', 'You have successfully complete your address');
                    this.router.navigate(['/profile/address-book']);
                }
            });
        }
        else {
            var body2 = {
              "type": this.detailAddress['type'],
              "address": this.address,
              //"city": this.city,
              "city": this.township,
              "province": this.province,
              "regions": this.region,
              "villages": parseInt(this.village),
              "phone": this.phoneNumber,
              "name": this.fullName,
              "is_primary": this.is_primary,
              "postal_code": ""
            }
            this.http.patch(apiDescriptor.url+'users/profile/address/'+this.stat,body2).subscribe(result => {
                if (result.status == 200){
                    var d = JSON.parse(result['_body']);
                    this.toasterService.pop('success', 'Address Updated', 'You have successfully update your address');
                    this.router.navigate(['/profile/address-book']);
                }
            });

        }
    }

}
