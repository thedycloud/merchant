import { Component, OnInit, ViewContainerRef } from '@angular/core';
import { FormControl, FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Router, NavigationEnd,ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs/Subscription';
import { AppState } from '../../app.service';
import { AuthService } from '../../../services/auth';
import { HttpClient } from '../../../services/http-client';
import { defaultLang, apiDescriptor } from '../../globals';
import { ShowHideInput } from '../../helper/show-hide-input';
import { CookieService } from 'angular2-cookie/core';
import { Title } from '@angular/platform-browser';
import { ToastsManager } from 'ng2-toastr';
import { emailPattern, usernamePatter, namePattern, passwordPattern, phonePattern } from '../../helpers/regex';

declare var $:any;

@Component({
    selector: 'register-merchant',
    template: require('./registerMerchant.component.html'),
    styleUrls: ['./registerMerchant.component.css']
})

export class RegisterMerchantComponent implements OnInit {

    public registerForm: FormGroup;
    termsClicked: boolean = false;
    showPassword: boolean = false;
    showConfirmPassword: boolean = false;
    private loginType:Object = {type:'',uid:''};
    public subscription: Subscription;
    notif: boolean = true;
    avatar: any;
    message: String;
    public regionsAll: any[];
    public provinces: any[];
    private list_courier: any[] = [];
    private courier_ids = {};
    subdistricts: any;

    constructor(
        private au: AuthService,
        private http: HttpClient,
        private router: Router,
        private titleService: Title,
        private activatedRoute: ActivatedRoute,
        public toastr: ToastsManager,
        vcr: ViewContainerRef,
        fb: FormBuilder
    ) {
        this.subscription = this.au.auth().subscribe(message => {
            if (message){
                if (message.error){
                    if (message.type=='email'){
                        this.popToast('error','Login using email',message.error);
                    }
                    else if (message.type=='facebook'){
                        $('a[href="#register"]').tab('show');
                        this.registerForm.controls['email'].setValue(message.data.email);
                        this.loginType = {type:'facebook',uid:message.data.facebook_user_id,access_token:message.data.access_token}
                    }
                    else if(message.type=='google'){
                        console.log(this.registerForm.value)
                        this.registerForm.controls['email'].setValue(message.data.email);
                        this.registerForm.controls['full_name'].setValue(message.data.full_name);

                        this.loginType = {type: message.type, access_token: message.data.access_token, uid: message.data.google_user_id};
                    }
                }
                else {
                }
            }
        });
        this.toastr.setRootViewContainerRef(vcr);
        
        
        
        this.registerForm = fb.group({
            url: [null, Validators.compose([Validators.required])],
            email: [null, Validators.compose([Validators.required, Validators.pattern(emailPattern)])],
            // username: [null, Validators.compose([Validators.required, Validators.minLength(8), Validators.maxLength(20), Validators.pattern(usernamePatter)])],
            full_name: [null, Validators.compose([Validators.required, Validators.pattern(namePattern)])],
            name: [null, Validators.compose([Validators.required])],
            password: [null, Validators.compose([Validators.required, Validators.minLength(6), Validators.pattern(passwordPattern)])],
            confirm_password: [null, Validators.compose([Validators.required, Validators.minLength(6), Validators.pattern(passwordPattern)])],
            gender: [''],
            phone: [null, Validators.compose([Validators.required, Validators.pattern(phonePattern), Validators.minLength(10), Validators.maxLength(12)])],
            birth_date: [''],
            region_id: [null, Validators.compose([Validators.required])],
            district_id: [null, Validators.compose([Validators.required])],
            township_id: [null, Validators.compose([Validators.required])],
            courier_id: [null, Validators.compose([Validators.required])],
            address: [null, Validators.compose([Validators.required])],
            postal_code: [null, Validators.compose([Validators.required])],

        })
    }

    getListCourier(){
        this.http.get(apiDescriptor.url+'users/cms/couriers').subscribe(result => {
           if (result.status == 200){
               var d = JSON.parse(result['_body']);
               this.list_courier = d.data;
           }
        },
        error => {
            console.log(error);
        });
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
    ngOnInit() {
        this.au.checkCredential();
        this.setRegion();
        this.getListCourier();
        console.log(this.registerForm.statusChanges);
    }
    ngOnDestroy() {
        // unsubscribe to ensure no memory leaks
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
    ngAfterViewInit(){
        let data = this.registerForm.value;
        let today = new Date();
        // $("#btn-register-merchant").one('click', function (event) {  
        //     event.preventDefault();
        //     //do something
        //     $(this).prop('disabled', true);
        // });
        $(document).ready(function () {
            // $(".datepicker").datepicker({
            //     format: 'dd MM yyyy',
            // });
            $('.datepicker').datepicker({
                format: 'dd MM yyyy',
                autoclose:true,
                endDate: '-17Y',
                maxDate: '-17Y'
    
            }).on('changeDate', function (ev) {
                    $(this).datepicker('hide');
                    console.log($(".datepicker").datepicker().val());
                });
    
    
            $('.datepicker').keyup(function () {
                if (this.value.match(/[^0-9]/g)) {
                    this.value = this.value.replace(/[^0-9^-]/g, '');
                }
            });
            $('#labelBirthday').click(function() {
                $(".datepicker").focus();
            });
        })
    }
  
    clickShowPass() {
      this.showPassword = !this.showPassword;
    }
  
    clickShowConfirmPass() {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
    notifChange() {
        this.notif = !this.notif
    }
    triggerUpload(){
        $(function () {
            let fileUpload = $("#image");
            fileUpload.click();
        })
    }
    onFileChanged(event: any) {
        let reader = new FileReader();
        let avatar = new FormData();
        let files = event.target.files;
        let file = files.item(0);

        this.registerForm.patchValue({avatar: file})
        
        reader.onload = function (e: any) {
            $("#avatar").attr('src', e.target.result);
        }
        reader.readAsDataURL(event.target.files[0])

        console.log(this.registerForm.value)
    }

    submit() {
        let data = this.registerForm.value;
        if(data['password'] == data['confirm_password']) {
            if( (data['email'] != null && data['name'] != null) && data['name'] == null) {
                this.popToast('error', 'Registration', 'Name can not empty');
                $('#btn-register-merchant').prop("disabled", false);
            } else if( (data['email'] != null && data['name'] != null) && (data['password'] == null || data['confirm_password'] == null) ) {
                this.popToast('error', 'Registration', 'Password or Confirmation Password can not empty');
                $('#btn-register-merchant').prop("disabled", false);
            } else if( (data['email'] != null && data['name'] != null && data['password'] != null && data['confirm_password'] != null) && data['phone'] == null) {
                this.popToast('error', 'Registration', 'Phone Number can not empty');
                $('#btn-register-merchant').prop("disabled", false);
            } else if ( (data['email'] != null && data['name'] != null && data['password'] != null && data['confirm_password'] != null && data['phone'] != null ) ) {
                this.submitRegister();
            } else {
                this.popToast('error', 'Registration', 'Field with an asterisk are mandatory');
                $('#btn-register-merchant').prop("disabled", false);
            }
        } else {
            this.popToast('error', 'Registration', 'Password mismatch');
            $('#btn-register-merchant').prop("disabled", false);
        }
        $(document).ready(function(){
            $('#birth_date').removeAttr('required');
            $('#gender').removeAttr('required');
        });
    }
    submitRegister() {

        var objAttr = this.courier_ids;
        var par_ids = [];

        for (var key in objAttr) {
          if (objAttr.hasOwnProperty(key)) {
            if(objAttr[key] != undefined && objAttr[key] != ""){
              par_ids.push({"shipping_id":key});
            }
          }
        }

        if(par_ids.length == 0){
          this.popToast('error', 'Cannot Continue', 'Courier is mandatory');
        } else {

        let data = this.registerForm.value;
        data['shippings'] = par_ids;
        let year;
        let month;
        let date;
        let tanggal = new Date($(".datepicker").datepicker().val());
        if(tanggal.toDateString() == 'Invalid Date') {
            data['birth_date'] = '';
        } else {
            year = tanggal.getFullYear();
            month = (tanggal.getMonth()+1);
            date = (tanggal.getDate());
            data['birth_date'] = year+'-'+month+'-'+date;
        }
        if(!data['phone'].includes("+62")) {
            data['phone'] = '+62'+data['phone'];
        }
        console.log(data);
        this.http.post(apiDescriptor.url+'merchants/session/signup', data).subscribe(res => {
            var d = JSON.parse(res['_body']);
            if (res.status == 200){
                this.popToast('success',' Registration','Merchant Registered, check your email for email confirmation');
                $('#btn-register-merchant').prop("disabled", true);
                setTimeout(() => {
                    window.location.replace('http://whizliz-merchant.stagingapps.net/login');
                }, 5000);
            }
            else {
                this.message = d.message;
                this.popToast('error',' Registration',d.message);
                $('#btn-register-merchant').prop("disabled", false);
            }
        }, error2 => {
            var d = JSON.parse(error2['_body']);
            this.message = d.message;
            this.popToast('error',' Registration',d.message);
            $('#btn-register-merchant').prop("disabled", false);
        })
        }
    }

    resetRegion(){
        // $('#city').attr("disabled", true);
        this.registerForm.controls['district_id'].setValue(null);
        this.registerForm.controls['township_id'].setValue(null);
        $('#township').attr("disabled", true);
        // this.addNewAddress.controls['city'].setValue(null);
        // this.addNewAddress.controls['villages'].setValue(null);
        this.changeRegion();
    }
    resetSubdistrict(){
        // $('#city').attr("disabled", true);
        // $('#village').attr("disabled", true);
        // this.registerForm.controls['township_id'].setValue(null);
        console.log(this.subdistricts);
        // this.addNewAddress.controls['city'].setValue(null);
        // this.addNewAddress.controls['villages'].setValue(null);
    }

    resetProvince(){
        // $('#village').attr("disabled", true);
        // this.addNewAddress.controls['city'].setValue(null);
        // this.addNewAddress.controls['villages'].setValue(null);
        // this.changeProvince();
        this.registerForm.controls['township_id'].setValue(null);
        this.changeDistrict();
    }

    // resetCity(){
    //     this.addNewAddress.controls['villages'].setValue(null);
    //     this.changeCity();
    // }

    // resetVillage(){
    //  this.changeVillage();
    // }

    changeRegion(){
        if(this.registerForm.controls['region_id'].value != 'null'){
            this.http.get(apiDescriptor.url+'users/cms/state/province/'+this.registerForm.controls['region_id'].value).subscribe(result=>{
                if(result.status == 200){
                    var d = JSON.parse(result['_body']);
                    this.provinces = d.data;
                    console.log(this.registerForm.controls['region_id'].value);
                    $('#province').attr("disabled", false);
                }
                // $('#province').attr("disabled", true);
            });
        } else {
            this.registerForm.controls['district_id'].setValue(null);
            // this.addNewAddress.controls['city'].setValue(null);
            // this.addNewAddress.controls['villages'].setValue(null);
            $('#province').attr("disabled", true);
            // $('#city').attr("disabled", true);
            // $('#village').attr("disabled", true);
        }
    }
    changeDistrict(){
        if(this.registerForm.controls['district_id'].value != 'null'){
            this.http.get(apiDescriptor.url+'users/cms/state/city/'+this.registerForm.controls['district_id'].value).subscribe(result=>{
                if(result.status == 200){
                    var d = JSON.parse(result['_body']);
                    this.subdistricts = d.data;
                    console.log(this.subdistricts);
                    $('#township').attr("disabled", false);
                }
                // $('#province').attr("disabled", true);
            });
        } else {
            this.registerForm.controls['township_id'].setValue(null);
            // this.addNewAddress.controls['city'].setValue(null);
            // this.addNewAddress.controls['villages'].setValue(null);
            $('#township').attr("disabled", true);
            // $('#city').attr("disabled", true);
            // $('#village').attr("disabled", true);
        }
    }
}