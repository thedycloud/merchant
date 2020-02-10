import {
    Component,
    OnInit,
    ViewContainerRef,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '../../../../../services/http-client';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../../../services/auth';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { emailPattern, usernamePatter, namePattern, phonePattern } from '../../../../helpers/regex';
import { ToastsManager } from 'ng2-toastr';

declare var require:(any);
declare var $:(any);

@Component({
    selector: 'my-address',
    template: require('./my-address.view.html')
})
export class MyAddressComponent implements OnInit {
    private user: Object = {};
    private sPrimaryAddress: Object = {};
    private sAltAddress: any[] = [];
    private bPrimaryAddress: Object = {};
    private bAltAddress: any[] = [];
    private order: any[] = [];
    private accessToken: string = undefined;
    private subscription: Subscription;
    private address: any[] = [];
    private myAddress: any[] = [];
    public addNewAddress: FormGroup;
    primary: boolean = false;
    buttonAddress: boolean;
    id: number;
    public regionsAll: any[];
    public provinces: any[];
    public cities: any[];
    public villageAll: any[];
    
    constructor(private http: HttpClient,private au: AuthService,private router: Router, public fb: FormBuilder, public toastr: ToastsManager,
        vcr: ViewContainerRef) {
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
        this.toastr.setRootViewContainerRef(vcr);
    }

    public ngOnInit() {
        window.scrollTo(0, 0);
        this.au.checkCredential();
        this.addNewAddress = this.fb.group({
            type: [1],
            name: [null, Validators.compose([Validators.required, Validators.pattern(namePattern)])],
            address: [null],
            phone: [null, Validators.compose([Validators.required, Validators.pattern(phonePattern), Validators.minLength(10), Validators.maxLength(12)])],
            postal_code: [null, Validators.compose([Validators.maxLength(5), Validators.minLength(5)])],
            is_primary: [this.primary],
            regions : [null, Validators.compose([Validators.required])],
            districts : [null, Validators.compose([Validators.required])],
            city : [null],
            // villages : [null],
            
        })
       
        
       
    }
    ngOnDestroy() {
        this.subscription.unsubscribe();
     }


    private setRegion(){
        this.http.get(apiDescriptor.url+'users/cms/state/region').subscribe(result=>{
            if(result.status == 200){
                var d = JSON.parse(result['_body']);
                this.regionsAll = d.data;
            }
        });
    }
     
    private setData(){
        // this.http.get(apiDescriptor.url+'users/profile/myaccount').subscribe(result => {
        //     if (result.status == 200){
        //         var d = JSON.parse(result['_body']);
        //         this.user = d.data;
        //     }
        // });
        
        // this.http.get(apiDescriptor.url+'users/order/lists?limit=10&offset=0').subscribe(result => {
        //     if (result.status == 200){
        //         var d = JSON.parse(result['_body']);
        //         this.order = d.data;
        //         for (var i=0;i<this.order.length;i++){
        //             var x = this.order[i].order_date.split('T')[0]
        //             this.order[i]['dt'] = x.split('-')[2] + '/' + x.split('-')[1] + '/' + x.split('-')[0]

        //         }
        //     }
        // });
        this.http.get(apiDescriptor.url+'users/profile/address/1').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.sPrimaryAddress = {
                    // "id": "0",
                    // "ds": "p-0",
                    // "name": "",
                    // "type": null,
                    // "phone": "",
                    // "address": "",
                    // "region": "",
                    // "province": "",
                    // "city": "",
                    // "village": "",
                    // "primary": false,
                    // "postal_code": "",
                    // "is_primary": false
                };
                this.sAltAddress = [];
                // for (var i=0;i<d.data.length;i++){
                //     if (d.data[i].is_primary==true){
                //         d.data[i]['ds'] = 'p-'+d.data[i].id
                //         this.sPrimaryAddress = d.data[i];
                //     }
                // }
                for (var i=0;i<d.data.length;i++){
                    if (d.data[i].primary==true){
                        this.sPrimaryAddress = d.data[i];
                    }
                    else {
                        this.sAltAddress.push(d.data[i]);
                    }
                }
                this.myAddress = d.data;
                console.log(this.myAddress)
            }
        });
        

        // this.http.get(apiDescriptor.url+'users/profile/address/2').subscribe(result => {
        //     if (result.status == 200){
        //         var d = JSON.parse(result['_body']);
        //         this.bPrimaryAddress = {
        //             "id": '00',
        //             "ds": 'p-00',
        //             "name": "",
        //             "type": null,
        //             "phone": "",
        //             "address": "",
        //             "province": "",
        //             "city": "",
        //             "primary": false,
        //             "postal_code": "",
        //             "is_primary": false
        //         };
        //         this.bAltAddress = [];
        //         for (var i=0;i<d.data.length;i++){
        //             if (d.data[i].is_primary==true){
        //                 d.data[i]['ds'] = 'p-'+d.data[i].id
        //                 this.bPrimaryAddress = d.data[i];
        //             }
        //         }
        //         /*for (var i=0;i<d.data.length;i++){
        //             if (d.data[i].primary==true){
        //                 this.bPrimaryAddress = d.data[i];
        //             }
        //             else {
        //                 this.bAltAddress.push(d.data[i]);
        //             }
        //         }*/
        //     }
        // });
    }


    changePrimary(){
        this.primary = !this.primary;
    }

    resetRegion(){
        $('#city').attr("disabled", true);
        $('#village').attr("disabled", true);
        this.addNewAddress.controls['districts'].setValue(null);
        this.addNewAddress.controls['city'].setValue(null);
        // this.addNewAddress.controls['villages'].setValue(null);
        this.changeRegion();
    }

    resetProvince(){
        $('#village').attr("disabled", true);
        this.addNewAddress.controls['city'].setValue(null);
        // this.addNewAddress.controls['villages'].setValue(null);
        this.changeProvince();
    }

    // resetCity(){
        // this.addNewAddress.controls['villages'].setValue(null);
        // this.changeCity();
    // }

    // resetVillage(){
    //  this.changeVillage();
    // }

    changeRegion(){
        if(this.addNewAddress.controls['regions'].value != 'null'){
            this.http.get(apiDescriptor.url+'users/cms/state/province/'+this.addNewAddress.controls['regions'].value).subscribe(result=>{
                if(result.status == 200){
                    var d = JSON.parse(result['_body']);
                    this.provinces = d.data;
                    console.log(this.addNewAddress.controls['regions'].value);
                    $('#province').attr("disabled", false);
                }
                // $('#province').attr("disabled", true);
            });
        } else {
            this.addNewAddress.controls['districts'].setValue(null);
            this.addNewAddress.controls['city'].setValue(null);
            // this.addNewAddress.controls['villages'].setValue(null);
            $('#province').attr("disabled", true);
            // $('#city').attr("disabled", true);
            // $('#village').attr("disabled", true);
        }
    }

    changeProvince(){
        if(this.addNewAddress.controls['districts'].value != 'null'){
            this.http.get(apiDescriptor.url+'users/cms/state/city/'+this.addNewAddress.controls['districts'].value).subscribe(result=>{
                if(result.status == 200){
                    var d = JSON.parse(result['_body']);
                    this.cities = d.data;
                    console.log(this.cities)
                    $('#city').attr("disabled", false);
                }
            });
        } else {
            this.addNewAddress.controls['city'].setValue(null);    
            // this.addNewAddress.controls['villages'].setValue(null);  
            // $('#city').attr("disabled", true);
            // $('#village').attr("disabled", true);
        }
    }

    // changeCity(){
    //     if(this.addNewAddress.controls['city'].value != 'null'){
    //         this.http.get(apiDescriptor.url+'users/cms/state/village/'+this.addNewAddress.controls['city'].value).subscribe(result=>{
    //             if(result.status == 200){
    //                 var d = JSON.parse(result['_body']);
    //                 this.villageAll = d.data;
    //                 console.log(this.villageAll)
    //                 $('#village').attr("disabled", false);
    //             }
    //         });
    //     } else {
    //         this.addNewAddress.controls['villages'].setValue(null);
    //         $('#village').attr("disabled", true);    
    //     }
    // }

    // changeVillage(){
    //     if(this.addNewAddress.controls['villages'].value != 'null'){
    //         console.log(this.addNewAddress.controls['villages'].value); 
    //     } else {
    //         this.addNewAddress.controls['villages'].setValue(null);
    //         $("#buttonAddress").attr("disabled", true);
    //     }
    // }

    private makeAsMainAddress(id){
        this.http.patch(apiDescriptor.url+'users/profile/setPrimaryAddress/' + id , {}).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.setData();
            }
        });
        this.popToast('success',' Change Main Address','Success Changed Main Address');
    }

    private deleteAddress(id){
        this.http.delete(apiDescriptor.url+'users/profile/address/' + id).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.setData();
            }
        });
        $('#deleteAddress').modal('hide');
        this.popToast('success',' Address','Address Deleted');
    }

    private ShowModalAddress(type, id){
        this.setRegion();
        $('#province').attr("disabled", true);
        // $('#city').attr("disabled", true);
        // $('#village').attr("disabled", true);
        if (type == 'add') {
        this.addNewAddress.reset();
        $('#AddNewAddress').modal('show');
        $('#modalTitle').text('Add New Address');
        $('#buttonModalAddress').text('Add Address');
        this.buttonAddress = true;     
        this.addNewAddress.controls['is_primary'].setValue(true);
        this.addNewAddress.controls['type'].setValue(1);                
        } else {
        $('#AddNewAddress').modal('show');
        $('#modalTitle').text('Change Address');
        $('#buttonModalAddress').text('Change Address');  

        this.buttonAddress = false;
        this.id = id;
        this.http.get(apiDescriptor.url+'users/profile/address_detail/' + id).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                console.log(d.data);
                this.addNewAddress.controls['name'].setValue(d.data['name']);
                this.addNewAddress.controls['phone'].setValue(d.data['phone']);
                this.addNewAddress.controls['address'].setValue(d.data['address']);
                this.addNewAddress.controls['regions'].setValue(d.data['region_id']);
                this.addNewAddress.controls['districts'].setValue(d.data['district_id']);
                this.addNewAddress.controls['city'].setValue(d.data['city_id']);
                // this.addNewAddress.controls['city'].setValue(30);
                // this.addNewAddress.controls['province'].setValue(6);        
                this.addNewAddress.controls['type'].setValue(1);        
                // this.addNewAddress.controls['villages'].setValue(d.data['vilage_id']);
                this.addNewAddress.controls['postal_code'].setValue(d.data['postal_code']);
                this.addNewAddress.controls['is_primary'].setValue(d.data['is_primary']);
                this.changeRegion();
                this.changeProvince();
                // this.changeCity();
                // this.changeVillage();
            }
        });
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


    submitNewAddress(type) {

        if(type == true){
            let data = this.addNewAddress.value;
            data.regions = parseInt(data.regions);
            data.districts = parseInt(data.districts);
            data.city = parseInt(data.city);
            // data.villages = parseInt(data.villages);
            data.postal_code = parseInt(data.postal_code);
            console.log(data);
            this.http.post(apiDescriptor.url+'users/profile/address',data).subscribe(result2 => {
                var d = JSON.parse(result2['_body']);
                if (result2.status == 200){
                    // this.router.navigate(['/profile/edit-profile']);
                    $('#AddNewAddress').modal('hide');
                    this.popToast('success',' Address','New Address Registered');
                    this.setData();
                    // alert('error ' + d.message)
    
                }
                else {
                    this.popToast('error',' Address',d.message);
                    // alert('error ' + d.message)
                }
            }, error2 => {
                var d = JSON.parse(error2['_body']);
                // this.toasterService.pop('error', 'Update Profile', d.message);
                this.popToast('error',' Address',d.message);
                // alert('error ' + d.message)
            });
        } else {
            let data = this.addNewAddress.value;
            data.regions = parseInt(data.regions);
            data.districts = parseInt(data.districts);
            data.city = parseInt(data.city);
            // data.villages = parseInt(data.villages);
            data.postal_code = parseInt(data.postal_code);
            console.log(data);
            this.http.patch(apiDescriptor.url+'users/profile/address/'+this.id, data).subscribe(result2 => {
                var d = JSON.parse(result2['_body']);
                if (result2.status == 200){
                    this.popToast('success',' Address','Address Updated');
                    // this.router.navigate(['/profile/edit-profile']);
                    $('#AddNewAddress').modal('hide');
                    this.setData();
                    // alert('error ' + d.message)
    
                }
                else {
                    this.popToast('error',' Address',d.message);
                    // alert('error ' + d.message)
                }
            }, error2 => {
                var d = JSON.parse(error2['_body']);
                // this.toasterService.pop('error', 'Update Profile', d.message);
                this.popToast('error',' Address',d.message);
                // alert('error ' + d.message)
            });
        }

    }


}
