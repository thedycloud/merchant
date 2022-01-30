import { Component, OnInit, OnDestroy } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../../globals';
import { HttpClient } from '../../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, FormArray, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ToasterContainerComponent, ToasterService} from 'angular2-toaster';

import {CookieService} from 'angular2-cookie/core';
// import { TextMaskModule } from 'angular2-text-mask';
// import createNumberMask from 'text-mask-addons/dist/createNumberMask';

// First, you need to create the `numberMask` with your desired configurations
// const numberMask = createNumberMask({
//   prefix: '',
//   suffix: '', // This will put the dollar sign at the end, with a space.
//   includeThousandsSeparator: true,
//   thousandsSeparatorSymbol: ',',
//   allowDecimal: true,
//   decimalSymbol: '.',
//   decimalLimit: 2,
//   requireDecimal: false,
//   allowNegative: false,
//   allowLeadingZeroes: false,
//   integerLimit: null
// })

declare var require:(any);
declare var $:any;

class ShortDescInfo {
  constructor(
      public description:string) { }
}


@Component({
    selector: 'add-documents',
    template: require('./add.view.html')
})
export class AddDocumentsComponent implements OnInit, OnDestroy {
    private toasterService: ToasterService;
    // public mask = numberMask;

    addDocumentsForm: FormGroup;
    sub: any;
    token: string = '';

    abcd: any;
    ktp: any;
    npwp: any;
    nib: any;
    siup: any;
    halalStatement: any;
    halalMui: any;
    companyProfile: any;
    countryStatus: any;

    subscription: Subscription;
    category: any[] = [];
    user:Object = {
         merchant_access_token: '',
         merchant_email: undefined,
         merchant_expired_date: '',
         merchant_first_name: '',
         merchant_full_name: '',
         merchant_last_name: '',
         merchant_provider: ''
     };
     attr_name;
     attr_val = {};
     attr_val2 = {};
     content: any;
     url1:string = 'assets/img/icon-upload-mainimg.png';
     url2:string = 'assets/img/icon-upload.png';
     url3:string = 'assets/img/icon-upload.png';
     url4:string = 'assets/img/icon-upload.png';
     url5:string = 'assets/img/icon-upload.png';
     elmurl1:any;
     elmurl2:any;
     elmurl3:any;
     elmurl4:any;
     elmurl5:any;
     private selectUndefinedOptionValue:any;

     meta_keyword: any;
     meta_description: any;
     meta_title: any;
     size_guide: any;

     imgCount: number = 0;

     regAttr: any[] = [];

    imageChangedEvent1: any = '';
    imageChangedEvent2: any = '';
    imageChangedEvent3: any = '';
    imageChangedEvent4: any = '';
    imageChangedEvent5: any = '';
    croppedImage1: any = '';
    croppedImage2: any = '';
    croppedImage3: any = '';
    croppedImage4: any = '';
    croppedImage5: any = '';

    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService,
        private cookieServices: CookieService,
        toasterService: ToasterService) {
            this.subscription = this.au.auth().subscribe(message => {
                if (message){
                    if (!message.error){
                        this.user=message;
                        this.token = message.merchant_access_token;
                    }
                }
                else {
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
        
        var country = this.cookieServices.get('merchant_country_id');
        if(country == '100'){
            this.countryStatus = "local";
        }
        else{
            this.countryStatus = "international";
        }
        
        this.addDocumentsForm = new FormGroup({
            ktp: new FormControl('', [Validators.required]),
            npwp: new FormControl('', [Validators.required]),
            nib: new FormControl('', [Validators.required]),
            siup: new FormControl('', [Validators.required]),
            halalStatement: new FormControl('', [Validators.required]),
            halalMui: new FormControl('', [Validators.required]),
            companyProfile: new FormControl('', [Validators.required]),
        });
        this.get_profile();
    }

    
    public get_profile() {
        this.http.setToken(this.token);
        this.http.get(apiDescriptor.url + 'merchants/session/profile').subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body']);
                this.ktp = d.data.ktp_doc_url;
                this.npwp = d.data.npwp_doc_url;
                this.nib = d.data.nib_doc_url;
                this.siup = d.data.siup_doc_url;
                this.halalStatement = d.data.halal_statement_doc_url;
                this.halalMui = d.data.halal_mui_doc_url;
                this.companyProfile = d.data.company_profile_doc_url;
            }
        });
    }

    public popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }

    private add_documents(a,submit_type){
        var formData: any = new FormData();
        if(this.countryStatus == "local"){
        formData.append("npwp_doc", this.addDocumentsForm.get('npwp').value);
        formData.append("ktp_doc", this.addDocumentsForm.get('ktp').value);
        formData.append("nib_doc", this.addDocumentsForm.get('nib').value);
        formData.append("siup_doc", this.addDocumentsForm.get('siup').value);
        
        }else{
        formData.append("ktp_doc", this.addDocumentsForm.get('ktp').value);
        formData.append("siup_doc", this.addDocumentsForm.get('siup').value);
        formData.append("halal_statement_doc", this.addDocumentsForm.get('halalStatement').value);
        formData.append("halal_mui_doc", this.addDocumentsForm.get('halalMui').value);
        formData.append("company_profile_doc", this.addDocumentsForm.get('CompanyProfile').value);
        }
        console.log("formData",formData);

        this.http.setToken(this.token);
        
                this.http.postBlob(apiDescriptor.url+'merchants/session/updatedoc',formData).subscribe(result => {
                    if (result.status === 200) {
                    this.popToast('success','Update Documents','Document Updated');
                            //   window.location.reload();
                    }
                      else{
                          var d = JSON.parse(result['_body']);
                          this.popToast('error','Add product',d.message);
                      }
                  },
                  error => {
                      console.log(error);
                      var d = JSON.parse(error['_body']);
                      this.popToast('error','Add product','An error occured. ' + d.message);
                      $('#save').prop('disabled', false);
                      $('#save-new').prop('disabled', false);
                      $('#save-duplicate').prop('disabled', false);
                  });
            
           

        
    }
    ru(event,type) {

        if (event.target.files && event.target.files[0]) {
             this['elm'+type] = event.srcElement.files
             var reader = new FileReader();

             reader.onload = (event:any) => {
                 this[type] = event.target.result;
             }

             reader.readAsDataURL(event.target.files[0]);
        }
    }

    changeListener($event) : void {
        this.readThis($event.target);
      }
      
      readThis(inputValue: any): void {
        var file:File = inputValue.files[0];
        var myReader:FileReader = new FileReader();
      
        myReader.onloadend = (e) => {
          this.abcd = myReader.result;
          console.log("inifoto",this.abcd);
        }
        myReader.readAsDataURL(file);
      }

    // Validate Discount
    setDiscountValid(){
        var start = new Date();
        $('#discount_valid_from').datepicker({
            startDate : start,
        // update "toDate" defaults whenever "fromDate" changes
        }).on('changeDate', function(){
            // set the "toDate" start to not be later than "fromDate" ends:
            $('#discount_valid_to').datepicker('setStartDate', new Date($(this).val()));
        });

        
        $('#discount_valid_to').datepicker({
            startDate : start,
        // update "fromDate" defaults whenever "toDate" changes
        }).on('changeDate', function(){
            // set the "fromDate" end to not be later than "toDate" starts:
            $('#discount_valid_from').datepicker('setEndDate', new Date($(this).val()));
        });

    }


    ngAfterViewInit(){

        this.setDiscountValid();

        // //Validate Double Click
        // $("#save").one('click', function (event) {  
        //     event.preventDefault();
        //     //do something
        //     $(this).prop('disabled', true);
        // });
        // $("#save-new").one('click', function (event) {  
        //     event.preventDefault();
        //     //do something
        //     $(this).prop('disabled', true);
        // });
        // $("#save-duplicate").one('click', function (event) {  
        //     event.preventDefault();
        //     //do something
        //     $(this).prop('disabled', true);
        // });

         
        $("textarea[maxlength]").bind('input propertychange', function() {  
            var maxLength = $(this).attr('maxlength');  
            if ($(this).val().length > maxLength) {  
                $(this).val($(this).val().substring(0, maxLength));  
            }  
        });  

      }

    ngOnDestroy() {
        // unsubscribe to ensure no memory leaks
        this.subscription.unsubscribe();
    }    

}
