import { Component, OnDestroy,OnInit, ViewContainerRef } from '@angular/core';
//import { Router }            from '@angular/router';
import { TranslateService } from '../../translate';
import { defaultLang,apiDescriptor } from '../globals';
import { HttpClient } from '../../services/http-client';
import { FormControl, FormGroup, Validators,ValidatorFn, RequiredValidator } from '@angular/forms';
import { Router } from '@angular/router';
declare var require:(any);
import { AuthService } from '../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { ToasterContainerComponent, ToasterService } from 'angular2-toaster';
import { Overlay } from 'angular2-modal';


declare var require:(any);
declare var $:any;


@Component({
    // moduleId: module.id,
    selector: '[register]',
    //templateUrl: './app/footer/footer.component.html'
    template: require('./register.view.html'),
    // styleUrls: [ './home.component.css' ],
    styleUrls: ['./register.view.css']
})
export class RegisterComponent implements OnInit,OnDestroy {
    
    private toasterService: ToasterService;
    public orderStatusText: string;
    public sellOnHokebaText: string;
    public merchantCornerText: string;
    public customerCareText: string;
    public downloadAppText: string;
    public supportedLangs: any[];
    registerForm: FormGroup;
    errMsg:string = '';
    subscription: Subscription;
    urlFE: String;
    country: any;
    errStt: any;
    phoneCodeNoPlus: string;
    phoneCode: string;
    showPassword: boolean = false;
    showTextfieldCompanyType: boolean = false;
    showConfirmPassword: boolean = false;

    constructor(
        toasterService: ToasterService,
        overlay: Overlay, 
        vcRef: ViewContainerRef,private _translate: TranslateService, private http: HttpClient,private router: Router,private au: AuthService) {
        
            this.toasterService = toasterService;
            overlay.defaultViewContainer = vcRef;
            this.urlFE = apiDescriptor.urlFE;
        this.subscription = this.au.auth().subscribe(message => {
            console.log('newAuth LoginComponent',message);
            if (message){
                if (!message.error){
                    console.log('Valid');
                    this.router.navigateByUrl('/');
                    this.subscription.unsubscribe();
                }
            }

        });
    }

    public ngOnInit() {
        var emailRegEx = "^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$";
        var passwordRegEx = "^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$"
        this.registerForm = new FormGroup({
            firstName: new FormControl('', [Validators.required, Validators.minLength(2)]),
            lastName: new FormControl('', [Validators.required, Validators.minLength(2)]),
            phone: new FormControl('', [Validators.required, Validators.minLength(5)]),
            zipCode: new FormControl('', [Validators.required, Validators.minLength(2)]),
            supplierName: new FormControl('', [Validators.required, Validators.minLength(2)]),
            address: new FormControl('', [Validators.required, Validators.minLength(2)]),
            country: new FormControl('', [Validators.required]),
            email: new FormControl('', [Validators.required, Validators.pattern('[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$')]),
            password: new FormControl('', [Validators.required, Validators.pattern('^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$')]),
            confirm_password: new FormControl('', [Validators.required, Validators.minLength(9)]),
            supplierType: new FormControl('', [Validators.required]),
            supplierTypeText: new FormControl(''),
            phoneCode: new FormControl(''),
        }, this.checkConfirmPassword());

        this.getcountry();

        
        //Validate Price
        $('#phone').keyup(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                return false;
            }
            this.value = this.value.replace(/[^0-9\.]/g,'');
        });

        $('#zipcode').keyup(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                return false;
            }
            this.value = this.value.replace(/[^0-9\.]/g,'');
        });
    }
    private isCurrentLang(lang: string) {
        return lang === this._translate.currentLang;
    }

     
    
    checkConfirmPassword() {
        return registerForm => {
          if (registerForm.get('password').value !== registerForm.get('confirm_password').value) 
          {
            return {required: 'at least one of the items is required'}
          }
          return null;
        } 
      }

      

    popToast(type: string, title: string, content: string) {
        this.toasterService.pop(type, title, content);
    }

    hitShowPassword(){
        if(this.showPassword == false){
            this.showPassword = true;
        }
        else{
            this.showPassword = false;
        }
        console.log("stt show pw", this.showPassword);
    }


    hitShowConfirmPassword(){
        if(this.showConfirmPassword == false){
            this.showConfirmPassword = true;
        }
        else{
            this.showConfirmPassword = false;
        }
        console.log("stt show pw", this.showConfirmPassword);
    }

    onChangeInputCompanyType(a){
        console.log("field", a);
        if(a == "Others"){
            this.showTextfieldCompanyType = true;
            this.registerForm.get('supplierTypeText').setValidators(Validators.required);
            this.registerForm.get('supplierTypeText').setErrors(null)
            this.registerForm.get('supplierTypeText').updateValueAndValidity();
        }
        else{
            this.showTextfieldCompanyType = false;
            this.registerForm.get('supplierTypeText').setValidators(null);
            this.registerForm.get('supplierTypeText').setErrors(null)
            this.registerForm.get('supplierTypeText').updateValueAndValidity();
        }
    }

    onChangeInputCountry(a){
        var selectedCountry = this.getDimensions(a);
        console.log("selectedCountry", selectedCountry);
        this.phoneCodeNoPlus = selectedCountry[0].phonecode
        this.phoneCode = '+'+this.phoneCodeNoPlus;
        console.log("phoneCode", this.phoneCode);
    }

    getDimensions(id) {
        var obj = this.country.filter(function(node) {
            return node.id==id;
        });
    
        return obj;   
    }

    changeValidators(){
        this.registerForm.get('supplierTypeText').setValidators(null);
        this.registerForm.get('supplierTypeText').setErrors(null)
        this.registerForm.get('supplierTypeText').updateValueAndValidity();
    }

    
    getcountry(){
        this.http.get(apiDescriptor.url + 'general/country').subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body']);
                this.country = d.data;
                console.log("country", this.country);
            }
        });
    }

    private selectLang(lang: string) {
        // set default;
        this._translate.use(lang);
    }

    private refreshText() {
        this.orderStatusText = this._translate.instant('order status');
        this.sellOnHokebaText = this._translate.instant('sell on hokeba');
        this.merchantCornerText = this._translate.instant('merchant corner');
        this.customerCareText = this._translate.instant('customer care');
        this.downloadAppText = this._translate.instant('download app');
    }
    private subscribeToLangChanged() {
        return this._translate.onLangChanged.subscribe(x => this.refreshText());
    }

    
    
    register(a){
        console.log(a);
        
        if (this.registerForm.get('password').errors) {
            this.popToast('error','Register','Password is invalid');
        }
        if(this.registerForm.get('email').errors){
            console.log(this.registerForm.get('email').errors);
            this.popToast('error','Register','Email is invalid');
        }
        if(this.registerForm.get('phone').errors){
            console.log(this.registerForm.get('phone').errors);
            this.popToast('error','Register','Phone Number is invalid');
        }
        // if(a._value.password != a._value.confirm_password){
            
        //     console.log(this.registerForm.get('email').errors);
        //     this.popToast('warning','Register','Password and confirmation password not match');
        // }

        if(this.registerForm.errors){
            console.log(this.registerForm.errors);
            this.popToast('error','Register','Password and confirmation password not match');
        }
        
        if(this.registerForm.valid){
        console.log(a)
        var supType = a._value.supplierType;
        if (supType == "Others"){
            supType = a._value.supplierTypeText
        }
        else{
            var supType = a._value.supplierType;
        }
        var param = {
              firstName: a._value.firstName,
              lastName: a._value.lastName,
              phone: this.phoneCodeNoPlus+ a._value.phone,
              supplierName: a._value.supplierName,
              address: a._value.address,
              country: a._value.country,
              email: a._value.email,
              password: a._value.password,
              confirm_password: a._value.confirm_password,
              supplierType: supType,
              zipcode: a._value.zipCode,
        }
        console.log("registerParam", param);
        this.http.post(apiDescriptor.url+'supplier/register',param).subscribe(result => {
            this.errStt = result.status;
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                console.log('authapi',d.data);
                this.popToast('success','Register',d.data.deskripsi);
                this.au.setEmailVerif(a._value.email);
                this.router.navigateByUrl('/verification-otp');
            }
        }, error =>{
            console.log("error",error);
            if(error.status == 500){
                this.popToast('error','Register',"Something Wrong, Register Can't be processed. Please Check Input");
            }
            else{
            var d = JSON.parse(error['_body']);
            this.popToast('error','Register',d.message +'. ' +d.data.deskripsi);
        }
        });
        }

    }
    
    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

    


}
