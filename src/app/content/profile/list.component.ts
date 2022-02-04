import { Component, OnInit, OnDestroy } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup,FormBuilder, Validators } from '@angular/forms';
import { ToasterContainerComponent, ToasterService } from 'angular2-toaster';
import { passwordPattern, namePattern, accountNumberPattern, phonePattern } from '../../helpers/regex';

declare var require: (any);
declare var $: any;

@Component( {
    selector: 'my-profile',
    template: require('./list.view.html')
})
export class ProfileComponent implements OnInit, OnDestroy {
    public profileForm: FormGroup;
    public sub: any;
    public subscription: Subscription;
    public token: string = '';
    public user: Object = {
         merchant_access_token: '',
         merchant_email: undefined,
         merchant_expired_date: '',
         merchant_first_name: '',
         merchant_full_name: '',
         merchant_last_name: '',
         merchant_provider: ''
     };
    public courier_ids : any[] = [];

    public logo:any;
    public url1:string = 'assets/img/icon-upload-mainimg.png';
    public imageChangedEvent1: any = '';
    public croppedImage1: any = '';
    private toasterService: ToasterService;
    private domain: any;
    private couriers: any;
    private list_courier: any[] = [];
    private list_township: any[] = [];
    private list_pickup_point: any[] = [];
    private list_city: any[] = [];

    
    country: any;
    countryNow: any;
    countryName: any;

    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService,
        toasterService: ToasterService,
        _fb: FormBuilder
        ) {
            this.subscription = this.au.auth().subscribe(message => {
                // console.log('newAuth HeaderMain2', message);
                if (message) {
                    if (!message.error) {
                        this.user = message;
                        this.token = message.merchant_access_token;
                    }

                }
                else {
                    console.log('masuk else');
                    this.user = {
                        merchant_access_token: '',
                        merchant_email: undefined,
                        merchant_expired_date: '',
                        merchant_first_name: '',
                        merchant_full_name: '',
                        merchant_last_name: '',
                        merchant_provider: ''
                    }
                    this.router.navigateByUrl('login');
                }

            });
            this.toasterService = toasterService;
        }

    public ngOnInit() {
        this.au.checkCredential();

        this.http.setToken(this.token);

        this.profileForm = new FormGroup( {
          email: new FormControl('', [Validators.required]),
          postal_code: new FormControl('', [Validators.required, Validators.maxLength(5), Validators.minLength(5)]),
          address: new FormControl('', [Validators.required]),
        //   url: new FormControl('', [Validators.required]),
          name: new FormControl('', [Validators.required]),
        //   full_name: new FormControl('', [Validators.required, Validators.pattern(namePattern)]),
        //   gender: new FormControl('', [Validators.required]),
          phone_number: new FormControl('', [Validators.required]),
        //   date_of_birth: new FormControl('', []),
        //   photo: new FormControl('', []),
        //   pickup_point: new FormControl('',[Validators.required]),
        //   region: new FormControl('',[Validators.required]),
        //   city: new FormControl('',[Validators.required]),
        //   courier_id: new FormControl([],[]),
        //   password: new FormControl('',[Validators.pattern(passwordPattern)]),
        //   account_number: new FormControl('', [Validators.required, Validators.maxLength(10), Validators.minLength(10), Validators.pattern(accountNumberPattern)]),
        //   account_alias: new FormControl('', [Validators.required, Validators.pattern(namePattern)]),
          countryy: new FormControl('', [Validators.required]),
        });

        this.get_profile();
        
        this.clearImgCroppedContainer();
    }

    public popToast(type: string, title: string, content: string) {
        this.toasterService.pop(type, title, content);
    }

    
    getcountry(){
        this.http.get(apiDescriptor.url + 'general/country').subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body']);
                this.country = d.data;
                var cid = this.getDimensions(this.countryNow);
                this.countryName = cid[0].name;
                console.log("cccccccccccccccccc", this.countryName);
                this.profileForm.controls['countryy'].setValue(this.countryName);
                
                // this.profileForm.controls['countryy'].setValue(this.countryName);
                console.log("countryName",this.countryName);
                // console.log("country", this.country);
            }
        });
    }
    getDimensions(id) {
        var obj = this.country.filter(function(node) {
            return node.id==id;
        });
    
        return obj;   
    }


    public get_profile() {
        this.http.setToken(this.token);
        this.http.get(apiDescriptor.url + 'merchants/session/profile').subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body'])
                // console.log('data', d.data);
                // console.log('logo1',d.data.logo);
                this.domain = d.data.domain;
                this.couriers = d.data.couriers;
                this.logo = d.data.logo;
                // console.log(d);
                // this.getListCourier();
                this.getListTownship();
                // this.getListCity(d.data.region.id);
                // this.getListPickupPoint(d.data.district.id);
                this.countryNow = d.data.country_id;
                this.getcountry();
                
                this.profileForm.controls['email'].setValue(d.data.email);
                this.profileForm.controls['name'].setValue(d.data.name);
                // this.profileForm.controls['full_name'].setValue(d.data.full_name);
                this.profileForm.controls['address'].setValue(d.data.address);
                // this.profileForm.controls['url'].setValue(d.data.url);
                this.profileForm.controls['postal_code'].setValue(d.data.postal_code);
                this.profileForm.controls['phone_number'].setValue(d.data.phone);
                // this.profileForm.controls['gender'].setValue(d.data.gender);
                // this.profileForm.controls['date_of_birth'].setValue(d.data.birth_date);
                // $('#date_of_birth').datepicker('setDate', d.data.birth_date);
                // this.profileForm.controls['region'].setValue(d.data.region.id);
                // this.profileForm.controls['city'].setValue(d.data.district.id);
                // this.profileForm.controls['pickup_point'].setValue(d.data.township.id);
                // this.profileForm.controls['account_number'].setValue(d.data.account_number);
                // this.profileForm.controls['account_alias'].setValue(d.data.account_alias);
                this.loadProductImages();
                
            }
        });
    }


    public getListTownship() {
        this.http.setToken('');
        this.http.get(apiDescriptor.url + 'users/cms/state/region').subscribe(result => {
           if (result.status == 200){
               var d = JSON.parse(result['_body']);
               this.list_township = [];
               this.list_township = d.data;
           }
        },
        error => {
            console.log(error);
        });
    }


    // public getListCourier() {
    //     this.http.setToken('');
    //     this.http.get(apiDescriptor.url+'users/cms/couriers').subscribe(result => {
    //        if (result.status == 200){
    //             var d = JSON.parse(result['_body']);
    //             this.list_courier = d.data;
    //             this.assignCourierIds();
    //        }
    //     },
    //     error => {
    //         console.log(error);
    //     });
    // }

    public assignCourierIds(){
        console.log('corIds1',this.courier_ids);
        for (let c of this.couriers) {
            console.log('coriers',this.couriers);
            this.courier_ids[c.id] = c.id;
        };
        console.log('corIds2',this.courier_ids);
    }

    public getListCity(township_id) {
        this.http.setToken('');
        this.profileForm.controls['city'].setValue("");
        this.http.get(apiDescriptor.url + 'users/cms/state/province/'+township_id).subscribe(result => {
           if (result.status == 200){
               var d = JSON.parse(result['_body']);
               this.list_city = [];
               this.list_city = d.data;
               console.log(this.list_city);
           }
        },
        error => {
            console.log(error);
        });
    }

    public getListPickupPoint(city_id) {
        this.http.setToken('');
        this.profileForm.controls['pickup_point'].setValue("");
        this.http.get(apiDescriptor.url + 'users/cms/state/city/'+city_id).subscribe(result => {
           if (result.status == 200){
               var d = JSON.parse(result['_body']);
               this.list_pickup_point = [];
               this.list_pickup_point = d.data;
           }
        },
        error => {
            console.log(error);
        });
    }

    fileChangeEvent1(event: any, imgid): void {
        this.clearCropContainer();
        $('.crop-container1').show();
        $('#img-cropped1').show();
        this.imageChangedEvent1 = event;
        $('#' + imgid).hide();
    }
    imageCropped1(image: string) {
        this.croppedImage1 = image;
    }
    clearCropContainer(){
        $('.crop-container1').hide();
    }
    clearImgCroppedContainer(){
        $('#img-cropped1').hide();
    }

    private toDataURL(url,comp,ind, callback) {
      var xhr = new XMLHttpRequest();
      xhr.onload = function() {
        var reader = new FileReader();
        reader.onloadend = function() {
            if(ind == 1) comp.croppedImage1 = reader.result;
          // callback(reader.result);
          callback(comp);
        }
        reader.readAsDataURL(xhr.response);
      };
      xhr.open('GET', url);
      xhr.responseType = 'blob';
      xhr.send();
    }

    public loadProductImages(){
        console.log('logo',this.logo);
        this.url1 = this.logo;
        this.toDataURL(this.url1,this,'1', function(dataUrl) {
        })
    }

    public update_profile(a) {
        console.log('a',a);
        console.log('shippings',this.courier_ids);
        console.log("validitas",a)
        if (a.valid){
            // var objAttr = this.courier_ids;
            // var par_ids = [];
    
            // for (var key in objAttr) {
            //   if (objAttr.hasOwnProperty(key)) {
            //     if(objAttr[key] != undefined && objAttr[key] != ""){
            //       par_ids.push({"shipping_id":key});
            //     }
            //   }
            // };
    
            // var raw_files = "";
            // if(this.croppedImage1 != ""){
            //     raw_files = this.croppedImage1.replace(/^data:image\/(png|jpg);base64,/, '');
            // }

            this.http.setToken(this.token);
            // a._value.date_of_birth = $('#date_of_birth').val();
            var param = {
                // domain: this.domain,
                // url: a._value.url,
                address: a._value.address,
                zipcode: a._value.postal_code,
                // email: a._value.email,
                supplierName: a._value.name,
                // full_name: a._value.name,
                phone: a._value.phone_number,
                country: this.countryNow,
                
                // gender: a._value.gender,
                // birth_date: a._value.date_of_birth,
                // password: a._value.password,
                // region_id: a._value.region,
                // district_id: a._value.city,
                // township_id: a._value.pickup_point,
                // confirm_password: a._value.password,
                // shippings : par_ids,
                // photo : raw_files,
                // account_number: a._value.account_number,
                // account_alias: a._value.account_alias
              };
            console.log('submit', a);
            console.log('param', param);
    
            this.http.patch(apiDescriptor.url + 'merchants/session/update', param).subscribe(result => {
                // console.log(result);
                if (result.status ==  200) {
                    // var d = JSON.parse(result['_body']);
                    // console.log(result);
                    this.popToast('success', 'Update Profile', 'Your profile has been updated. ');
                    // this.router.navigateByUrl('my-profile');
                    window.location.reload();
                    // this.get_profile();
                    this.subscription = this.au.auth().subscribe(message => {
                   //      // console.log('newAuth HeaderMain2', message);
                   // console.log('kurir',this.list_courier);
                        if (message) {
                            if (!message.error) {
                                this.user = message;
                                this.router.navigateByUrl('dashboard');
                            }
    
                        }
                        else {
                            // console.log('masuk else')
                            this.user = {
                                merchant_access_token: '',
                                merchant_email: undefined,
                                merchant_expired_date: '',
                                merchant_first_name: '',
                                merchant_full_name: '',
                                merchant_last_name: '',
                                merchant_provider: ''
                            }
                            this.router.navigateByUrl('login');
                        }
    
                    });
    
    
                }
            },
            error => {
                console.log(error);
                // var d = JSON.parse(error['_body']);
                this.popToast('error', 'Update Profile', 'An error occured. ');
            });
        }        
    }


    public ngAfterViewInit() {
        $("#date_of_birth").datepicker( {
                format: 'yyyy-mm-dd',
                autoclose:true,
                endDate: '-17Y',
                maxDate: '-17Y',
        });
    }

    public ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

}
