import { Component, OnInit, OnDestroy } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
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
    selector: 'add-product',
    template: require('./add.view.html')
})
export class AddProductComponent implements OnInit, OnDestroy {
    private toasterService: ToasterService;
    // public mask = numberMask;

    addProductForm: FormGroup;
    sub: any;
    token: string = '';

    categories1: any[] = [];
    categories1Selected: string = '';
    categories2: any[] = [];
    categories2Selected: string = '';
    categories3: any[] = [];
    categories3Selected: string = '';
    warranty_type: any;

    price: any;
    min_price: any;
    max_price: any;
    brands: any[];
    sizes: any[] = [];
    list_sizes: any[];

    imageFile1: File = null;
    imageFile2: File = null;
    imageFile3: File = null;
    imageFile4: File = null;
    imageFile5: File = null;
    
    selectedMsdsFile: File = null;
    selectedMsdsImg: File = null;


    prodAttr: any[] = [];
    prodAttrSelected: string = '';
    prodAttrVal: any[] = [];
    prodAttrValSelected: string = '';

    subscription: Subscription;
    category: any[] = [];
    buttonLoader: boolean = false;
    buttonLoaderNew: boolean = false;
    buttonLoaderDupli: boolean = false;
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

    countryStatus: any;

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
        this.warranty_type = 0;
        

        $('#from_time').timepicki({
            show_meridian:false,
            min_hour_value:0,
            max_hour_value:23,
            step_size_minutes:1,
            overflow_minutes:true,
            increase_direction:'up',
            disable_keyboard_mobile: false
        });

        $('#to_time').timepicki({
            show_meridian:false,
            min_hour_value:0,
            max_hour_value:23,
            step_size_minutes:1,
            overflow_minutes:true,
            increase_direction:'up',
            disable_keyboard_mobile: false
        });

        //get api with token
        this.http.setToken(this.token);
        this.http.get(apiDescriptor.url+'merchants/products/attributes').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.prodAttr = [];
                // this.prodAttr = d.data;
                for (var i=0;i<d.data.length;i++){
                    if(d.data[i].name != "Operating System" &&
                        d.data[i].name != "Others" &&
                        d.data[i].name != "screen size (inches)" &&
                        d.data[i].name != "storage capacity"){
                        this.prodAttr.push({id:d.data[i].id,name:d.data[i].name});
                        this.setAttrVal2(d.data[i].id);
                    }
                    // this.attr_val[d.data[i].id] = d.data[i].id;
                    // console.log(this.prodAttr);
                }
            }
        });

        // //get api with token
        // this.http.get(apiDescriptor.url+'merchants/products/attributes').subscribe(result => {
        //     if (result.status == 200){
        //         var d = JSON.parse(result['_body'])
        //         this.prodAttr = [];
        //         for (var i=0;i<d.data.length;i++){
        //             this.prodAttr.push({id:d.data[i].id,name:d.data[i].name});
        //         }
        //     }
        // });


        //get api without token
        this.http.setToken('');

        this.addProductForm = new FormGroup({
          name: new FormControl('', [Validators.required, Validators.maxLength(70)]),
          metaTitle: new FormControl('', [Validators.required]),
          metaKeyword: new FormControl('', [Validators.required]),
          metaDescription: new FormControl('', [Validators.required]),
          category_1: new FormControl('', [Validators.required]),
          category_2: new FormControl(''),
          category_3: new FormControl(''),
          brand: new FormControl(''),
          currency: new FormControl(''),
          price: new FormControl(''),
          min_price: new FormControl('', [Validators.required]),
          max_price: new FormControl('', [Validators.required]),
          discount: new FormControl(''),
          discount_type: new FormControl(''),
          discount_date: new FormControl(''),
          discount_valid_from: new FormControl(null),
          discount_valid_to: new FormControl(null),
          from_time: new FormControl(null),
          to_time: new FormControl(null),
          diameter: new FormControl(''),
          number_of_diamond: new FormControl(''),
          diamond_color: new FormControl(''),
          diamond_clarity: new FormControl(''),
          stamp: new FormControl(''),
          certificate: new FormControl(''),
          kadar: new FormControl(''),
          weight_of_gold: new FormControl(''),
          sum_carat_of_gold: new FormControl(''),
          weight_of_gold_plus_diamond: new FormControl(''),
          packaging_size: new FormControl(''),
          weight_type: new FormControl(''),
          weight: new FormControl('', [Validators.required]),
          minimumQty: new FormControl('', [Validators.required]),
          dimension_x: new FormControl('',[Validators.required]),
          dimension_y: new FormControl('',[Validators.required]),
          dimension_z: new FormControl('',[Validators.required]),
          classification_good: new FormControl('', [Validators.required]),
        //   stock: new FormControl('', [Validators.required]),
          short_desc: new FormControl('', [Validators.required]),
          long_desc: new FormControl('', [Validators.required]),
          size_guide: new FormControl('', [Validators.required]),
          warranty: new FormControl(''),
          warranty_period: new FormControl(''),
          inside_box: new FormControl('', [Validators.required]),
          prod_attributes: new FormControl(''),
          prod_attributes_val: new FormControl(''),
          msdsdocfile: new FormControl('', [Validators.required]),
          msdsdocimage: new FormControl('', [Validators.required]),
          hs_code: new FormControl('', [Validators.required]),
        },this.requireMsdsControl());

        this.clearImgCroppedContainer();
        
        var country = this.cookieServices.get('merchant_country_id');
        if(country == '100'){
            this.countryStatus = "local";
        }
        else{
            this.countryStatus = "international";
        }
        console.log("countryStatus", this.countryStatus);

        this.categories1 = [];
        this.category = [];
        this.http.get(apiDescriptor.url+'users/cms/categories').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.category = d.data;
                this.setCategory1();
            }
        });

        this.list_sizes = [];
        this.http.get(apiDescriptor.url+'users/cms/size').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.list_sizes = d.data;
                // this.assignSizes();
                // console.log('list_sizes',this.list_sizes);
            }
        });

        this.http.setToken(this.token);
        // this.http.get(apiDescriptor.url+'users/cms/brand').subscribe(result => {
        this.http.get(apiDescriptor.url+'merchants/masterproduct').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                // console.log(d.data);
                this.brands = [];
                for (var i=0;i<d.data.brands.length;i++){
                    this.brands.push({id:d.data.brands[i].id,name:d.data.brands[i].name});
                }
            }
        });

        //Validate Price
        $('#price').keyup(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                return false;
            }
            this.value = this.value.replace(/[^0-9\.]/g,'');
        });

        $('#min_price').keyup(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                return false;
            }
            this.value = this.value.replace(/[^0-9\.]/g,'');
        });

        $('#max_price').keyup(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                return false;
            }
            this.value = this.value.replace(/[^0-9\.]/g,'');
        });

        //Validate Dimension
        $('#dimension_x').keyup(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                return false;
            }
            this.value = this.value.replace(/[^0-9\.]/g,'');
        });
        $('#dimension_y').keyup(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                return false;
            }
            this.value = this.value.replace(/[^0-9\.]/g,'');
        });
        $('#dimension_z').keyup(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                return false;
            }
            this.value = this.value.replace(/[^0-9\.]/g,'');
        });

        //Validate Diameter
        $('#diameter').keyup(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                return false;
            }
            this.value = this.value.replace(/[^0-9\.]/g,'');
        });

        //Validate Weight
        $('#weight').keyup(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                return false;
            }
            this.value = this.value.replace(/[^0-9\.]/g,'');
        });

        $('#minimumQty').keyup(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                return false;
            }
            this.value = this.value.replace(/[^0-9\.]/g,'');
        });

        // //Validate weight_of_gold
        // $('#weight_of_gold').keyup(function(e){ 
        //     if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
        //         return false;
        //     }
        //     this.value = this.value.replace(/[^0-9\.]/g,'');
        // });

        // //Validate sum_carat_of_gold
        // $('#sum_carat_of_gold').keyup(function(e){ 
        //     if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
        //         return false;
        //     }
        //     this.value = this.value.replace(/[^0-9\.]/g,'');
        // });

        // //Validate weight_of_gold_plus_diamond
        // $('#weight_of_gold_plus_diamond').keyup(function(e){ 
        //     if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
        //         return false;
        //     }
        //     this.value = this.value.replace(/[^0-9\.]/g,'');
        // });
        
        //Validate packaging_size
        $('#packaging_size').keyup(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                return false;
            }
            this.value = this.value.replace(/[^0-9\.]/g,'');
        });

        //Validate Number or Diamond
        $('#number_of_diamond').keyup(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                return false;
            }
            this.value = this.value.replace(/[^0-9\.]/g,'');
        });

        this.addProductForm.controls['discount_type'].setValue(0);
        $('#discount').attr('disabled', true);
        $('#discount_valid_from').attr('disabled', true);
        $('#discount_valid_to').attr('disabled', true);
        $('#from_time').attr('disabled', true);
        $('#to_time').attr('disabled', true);

        //Validate Discount
        $('#discount').keyup(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                return false;
            } 
            this.value = this.value.replace(/[^0-9\.]/g,'');
        });
        //Validate Discount Type
        $('#discount_period').hide();
        $('#discount_type').change(function(e){ 
            if($('#discount_type').val() == 2){
                $('#discount_period').show();
                $('#discount').val('');
                $('#discount').attr('maxlength', 2);
                $('#discount').attr('disabled', false);
                $('#discount').removeAttr('max');
                $('#discount_valid_from').attr('disabled', false);
                $('#discount_valid_to').attr('disabled', false);
                $('#from_time').attr('disabled', false);
                $('#to_time').attr('disabled', false);
            } else if ($('#discount_type').val() == 1){
                $('#discount_period').show();
                $('#discount').val('');
                $('#discount').attr('maxlength', 13);
                $('#discount').attr({
                    "max" : parseInt(($('#price').val()).replace(/\,/g,""))
                });
                $('#discount').attr('disabled', false);
                $('#discount_valid_from').attr('disabled', false);
                $('#discount_valid_to').attr('disabled', false);
                $('#from_time').attr('disabled', false);
                $('#to_time').attr('disabled', false);
            } else if($('#discount_type').val() == 0 || $('#discount_type').val() == ''){
                $('#discount_period').hide();
                $('#discount').val('');
                $('#discount_valid_from').val('');
                $('#discount_valid_to').val('');
                $('#from_time').val('');
                $('#to_time').val('');
                $('#discount').removeAttr('maxlength');
                $('#discount').attr('disabled', true);
                $('#discount_valid_from').attr('disabled', true);
                $('#discount_valid_to').attr('disabled', true);
                $('#from_time').attr('disabled', true);
                $('#to_time').attr('disabled', true);
            }
        });

    }

    public popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }

    changeValidators(){
        this.addProductForm.get('hs_code').setValidators(null);
        this.addProductForm.get('hs_code').setErrors(null)
        this.addProductForm.get('hs_code').updateValueAndValidity();
    }

    checkDiscount(){
        if($('#discount_type').val() == 1){
            if($('#discount').val() > parseInt(($('#price').val()).replace(/\,/g,""))){
                $('#discount').val(parseInt(($('#price').val()).replace(/\,/g,"")));
            }
        } else if($('#discount_type').val() == 2){
            $('#discount').attr('maxlength', 2);
            $('#discount').val($('#discount').val().slice(0, 2));
            $('#discount').removeAttr('max');
            $('#discount').attr('disabled', false);
        } else {
            $('#discount').val('');
            $('#discount').removeAttr('maxlength');
            $('#discount').attr('disabled', true);
            this.addProductForm.controls['discount'].setValue(0);
        }
    }

    fileChangeEvent1(event: any, imgid): void {
        for (let i = 0; i < event.target.files.length; i++) {
            const fsize = event.target.files[i].size; 
            const file = Math.round((fsize / 1024));

            if(file > 2024) {
                this.popToast("warning", "Image", "File too Big, please select a file less than 2 MB");
                $('imgInp-1').click();
            } else {
                var img = new Image();
                var imgHeight;
                var imgWidth;
                img.src = window.URL.createObjectURL( event.target.files[i] );
                img.onload = (e) => {
                    imgHeight = e['path'][0].naturalHeight;
                    imgWidth = e['path'][0].naturalWidth;

                    console.log(imgHeight, imgWidth)
                    if((imgHeight >= 250 && imgHeight <= 2000 ) && (imgWidth >= 250 && imgWidth <= 2000)) {
                        this.clearCropContainer();
                        $('.crop-container1').show();
                        $('#img-cropped1').show();
                        this.imageChangedEvent1 = event;
                        $('#' + imgid).hide();
                    } else {
                        this.popToast("warning", "Image", "File resolution too big or small, please select a file that have a resolution at least minimum of width or heigt 250px and maximum of width or heigt 2000px");
                    }
                }
            }
        }
    }
    fileChangeEvent2(event: any, imgid): void {
        for (let i = 0; i < event.target.files.length; i++) {
            const fsize = event.target.files[i].size; 
            const file = Math.round((fsize / 1024));

            if(file > 2024) {
                this.popToast("warning", "Image", "File too Big, please select a file less than 2 MB");
            } else {
                var img = new Image();
                var imgHeight;
                var imgWidth;
                img.src = window.URL.createObjectURL( event.target.files[i] );
                img.onload = (e) => {
                    imgHeight = e['path'][0].naturalHeight;
                    imgWidth = e['path'][0].naturalWidth;

                    console.log(imgHeight, imgWidth)
                    if((imgHeight >= 250 && imgHeight <= 2000 ) && (imgWidth >= 250 && imgWidth <= 2000)) {
                        this.clearCropContainer();
                        $('.crop-container2').show();
                        $('#img-cropped2').show();
                        this.imageChangedEvent2 = event;
                        $('#' + imgid).hide();
                    } else {
                        this.popToast("warning", "Image", "File resolution too big or small, please select a file that have a resolution at least minimum of width or heigt 250px and maximum of width or heigt 2000px");
                    }
                }
            }
        }
    }
    fileChangeEvent3(event: any, imgid): void {
        for (let i = 0; i < event.target.files.length; i++) {
            const fsize = event.target.files[i].size; 
            const file = Math.round((fsize / 1024));

            if(file > 2024) {
                this.popToast("warning", "Image", "File too Big, please select a file less than 2 MB");
            } else {
                var img = new Image();
                var imgHeight;
                var imgWidth;
                img.src = window.URL.createObjectURL( event.target.files[i] );
                img.onload = (e) => {
                    imgHeight = e['path'][0].naturalHeight;
                    imgWidth = e['path'][0].naturalWidth;

                    console.log(imgHeight, imgWidth)
                    if((imgHeight >= 250 && imgHeight <= 2000 ) && (imgWidth >= 250 && imgWidth <= 2000)) {
                        this.clearCropContainer();
                        $('.crop-container3').show();
                        $('#img-cropped3').show();
                        this.imageChangedEvent3 = event;
                        $('#' + imgid).hide();
                    } else {
                        this.popToast("warning", "Image", "File resolution too big or small, please select a file that have a resolution at least minimum of width or heigt 250px and maximum of width or heigt 2000px");
                    }
                }
            }
        }
    }
    fileChangeEvent4(event: any, imgid): void {
        for (let i = 0; i < event.target.files.length; i++) {
            const fsize = event.target.files[i].size; 
            const file = Math.round((fsize / 1024));

            if(file > 2024) {
                this.popToast("warning", "Image", "File too Big, please select a file less than 2 MB");
            } else {
                var img = new Image();
                var imgHeight;
                var imgWidth;
                img.src = window.URL.createObjectURL( event.target.files[i] );
                img.onload = (e) => {
                    imgHeight = e['path'][0].naturalHeight;
                    imgWidth = e['path'][0].naturalWidth;

                    console.log(imgHeight, imgWidth)
                    if((imgHeight >= 250 && imgHeight <= 2000 ) && (imgWidth >= 250 && imgWidth <= 2000)) {
                        this.clearCropContainer();
                        $('.crop-container4').show();
                        $('#img-cropped4').show();
                        this.imageChangedEvent4 = event;
                        $('#' + imgid).hide();
                    } else {
                        this.popToast("warning", "Image", "File resolution too big or small, please select a file that have a resolution at least minimum of width or heigt 250px and maximum of width or heigt 2000px");
                    }
                }
            }
        }
    }
    fileChangeEvent5(event: any, imgid): void {
        for (let i = 0; i < event.target.files.length; i++) {
            const fsize = event.target.files[i].size; 
            const file = Math.round((fsize / 1024));

            if(file > 2024) {
                this.popToast("warning", "Image", "File too Big, please select a file less than 2 MB");
            } else {
                var img = new Image();
                var imgHeight;
                var imgWidth;
                img.src = window.URL.createObjectURL( event.target.files[i] );
                img.onload = (e) => {
                    imgHeight = e['path'][0].naturalHeight;
                    imgWidth = e['path'][0].naturalWidth;

                    console.log(imgHeight, imgWidth)
                    if((imgHeight >= 250 && imgHeight <= 2000 ) && (imgWidth >= 250 && imgWidth <= 2000)) {
                        this.clearCropContainer();
                        $('.crop-container5').show();
                        $('#img-cropped5').show();
                        this.imageChangedEvent5 = event;
                        $('#' + imgid).hide();
                    } else {
                        this.popToast("warning", "Image", "File resolution too big or small, please select a file that have a resolution at least minimum of width or heigt 250px and maximum of width or heigt 2000px");
                    }
                }
            }
        }
    }

    
    imageCropped1(image: File) {
        this.croppedImage1 = image;
    }
    imageCropped2(image: string) {
        this.croppedImage2 = image;
    }
    imageCropped3(image: string) {
        this.croppedImage3 = image;
    }
    imageCropped4(image: string) {
        this.croppedImage4 = image;
    }
    imageCropped5(image: string) {
        this.croppedImage5 = image;
    }

    dataURItoBlob(dataURI) {
        const byteString = window.atob(dataURI);
        const arrayBuffer = new ArrayBuffer(byteString.length);
        const int8Array = new Uint8Array(arrayBuffer);
        for (let i = 0; i < byteString.length; i++) {
          int8Array[i] = byteString.charCodeAt(i);
        }
        const blob = new Blob([int8Array], { type: 'image/png' });    
        return blob;
     }
    clearCropContainer(){
        $('.crop-container1').hide();
        $('.crop-container2').hide();
        $('.crop-container3').hide();
        $('.crop-container4').hide();
        $('.crop-container5').hide();
    }
    clearImgCroppedContainer(){
        $('#img-cropped1').hide();
        $('#img-cropped2').hide();
        $('#img-cropped3').hide();
        $('#img-cropped4').hide();
        $('#img-cropped5').hide();
    }

    handleFile(event,fieldname) {
        if(fieldname == 'msdsdocfile'){
            this.selectedMsdsFile = <File>event.target.files[0];
        }

        if(fieldname == 'msdsdocimage'){
        this.selectedMsdsImg = <File>event.target.files[0];
        }
    }
    requireMsdsControl() {
        return addProductForm => {
          if (addProductForm.get('msdsdocfile').value === '' || addProductForm.get('msdsdocimage').value === '' 
          ) {
            return {required: 'msds still empty'}
          }
          return null;
        } 
      }
      


    public addCommas(nStr: string)
    {
        nStr += '';
        var x = nStr.split('.');
        var x1 = x[0];
        var x2 = x.length > 1 ? '.' + x[1] : '';
        var rgx = /(\d+)(\d{3})/;
        while (rgx.test(x1)) {
            x1 = x1.replace(rgx, '$1' + ',' + '$2');
        }
        return x1 + x2 ;
    }
    public removeCommas(nStr: string)
    {
        nStr = nStr.replace(/\,/g,"");
        return nStr ;
    }

    public onAmountChange(pricetype:string ,amount: string) {  
        // explicitly update state (one way data flow)
        // console.log(amount);
        if(pricetype == 'price'){
            this.price = this.addCommas(amount);
        }

        if(pricetype == 'min_price'){
            this.min_price = this.addCommas(amount);
        }

        if(pricetype == 'max_price'){
            this.max_price = this.addCommas(amount);
        }

    }
    public onAmountFocus(pricetype:string, amount: string) {  
        // console.log(amount);
        if(pricetype == 'price'){
            this.price = this.removeCommas(amount);
        }

        if(pricetype == 'min_price'){
            this.min_price = this.removeCommas(amount);
        }

        if(pricetype == 'max_price'){
            this.max_price = this.removeCommas(amount);
        }
    }
    public fillInMetaKeyword(amount: string) {
        // console.log(amount);
        this.meta_keyword = amount;
    }
    public fillInMetaDesc(amount: string) {
        // console.log(amount);
        this.meta_description = amount;
        // console.log('txt',amount.editor._.data);
    }
    public fillInMetaTitle(amount: string) {
        // console.log(amount);
        this.meta_title = amount;
        // console.log('txt',amount.editor._.data);
    }

    arr_shortdesc = [{'desc':''}];
    addShortDesc() {
        this.arr_shortdesc.push({'desc':''});
    }
    short_description = {};
    
    private setWarrantyType(a){
        // console.log(a);
        this.warranty_type = a;
    }


    private setCategory1(){
        this.categories1 = []
        for (var i=0;i<this.category.length;i++){
            this.categories1.push({id:this.category[i].id,name:this.category[i].name})
        }

    }
    private setCategory2(a){
        this.categories2 = [];
        this.categories3 = [];
        for (var i=0;i<this.category.length;i++){
            if (this.category[i].id == a){
                this.categories1Selected = a;
                for (var j=0;j<this.category[i].sub_category.length;j++){
                    this.categories2.push({id:this.category[i].sub_category[j].id,name:this.category[i].sub_category[j].name})
                }
            }

        }

    }
    private setCategory3(a){
        this.categories3 = [];
        for (var i=0;i<this.category.length;i++){
            if (this.category[i].id == this.categories1Selected){
                for (var j=0;j<this.category[i].sub_category.length;j++){
                    if(this.category[i].sub_category[j].id == a){
                        this.categories2Selected = a;
                        for (var k=0;k<this.category[i].sub_category[j].sub_category.length;k++){
                            this.categories3.push({id:this.category[i].sub_category[j].sub_category[k].id,name:this.category[i].sub_category[j].sub_category[k].name})
                        }
                    }

                }
            }

        }

    }

    private setAttrVal(a){
      // var user = this.user;
        this.http.setToken(this.token);
        this.http.get(apiDescriptor.url+'merchants/products/attributes/'+this.attr_name.id).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.prodAttrVal = [];
                for (var i=0;i<d.data.length;i++){
                    this.prodAttrVal.push({id:d.data[i].id,name:d.data[i].name});
                }
            }
        });
    }

    private setAttrVal2(a){
      // var user = this.user;
        this.http.setToken(this.token);
        this.http.get(apiDescriptor.url+'merchants/products/attributes/'+a).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                // this.prodAttrVal = [];
                for (var i=0;i<this.prodAttr.length;i++){
                    if(a == this.prodAttr[i].id){
                        this.prodAttr[i]['data'] = d.data;
                        // this.prodAttrVal.push({id:d.data[i].id,name:d.data[i].name});
                    }
                }

            }
        });
    }
    

    private add_product(a,submit_type){
        if (submit_type == 'default'){
            this.buttonLoader = true;
          }else if (submit_type == 'new'){
            this.buttonLoaderNew = true;
          }else if (submit_type == 'duplicate'){
            this.buttonLoaderDupli = true;
          }
        if(this.countryStatus == 'local'){
            this.changeValidators();
        }
        
        console.log("form",this.addProductForm);
        console.log("validitas",this.addProductForm.valid);
        if(this.addProductForm.valid){
        // a._value.discount_date = $('#discount-date').val();
        a._value.discount_valid_from = $('#discount_valid_from').val();
        a._value.discount_valid_to = $('#discount_valid_to').val();
        a._value.from_time = $('#from_time').val();
        a._value.to_time = $('#to_time').val();
        var objAttr = this.attr_val;
        // var objAttr2 = new Array();
        for (var key in objAttr) {
          if (objAttr.hasOwnProperty(key)) {
            if(objAttr[key] != undefined && objAttr[key] != ""){
              // delete objAttr[key]; 
              this.attr_val[key] = objAttr[key];
            }
          }
        };

        var raw_files = [];
        if(this.croppedImage1 != ""){
            
            raw_files.push(this.croppedImage2.replace(/^data:image\/(png|jpg);base64,/, ''));
            var base64 = (this.croppedImage1.replace(/^data:image\/(png|jpg);base64,/, ''));
            const imageName = 'prodpic1.png';
            const imageBlob = this.dataURItoBlob(base64);
            this.imageFile1 = new File([imageBlob], imageName, { type: 'image/png' });
            
        }
        if(this.croppedImage2 != ""){
            raw_files.push(this.croppedImage2.replace(/^data:image\/(png|jpg);base64,/, ''));
            var base64 = (this.croppedImage2.replace(/^data:image\/(png|jpg);base64,/, ''));
            const imageName = 'prodpic2.png';
            const imageBlob = this.dataURItoBlob(base64);
            this.imageFile2 = new File([imageBlob], imageName, { type: 'image/png' });
        }
        if(this.croppedImage3 != ""){
            raw_files.push(this.croppedImage3.replace(/^data:image\/(png|jpg);base64,/, ''));
            var base64 = (this.croppedImage3.replace(/^data:image\/(png|jpg);base64,/, ''));
            const imageName = 'prodpic3.png';
            const imageBlob = this.dataURItoBlob(base64);
            this.imageFile3 = new File([imageBlob], imageName, { type: 'image/png' });
        }
        if(this.croppedImage4!= ""){
            raw_files.push(this.croppedImage4.replace(/^data:image\/(png|jpg);base64,/, ''));
            var base64 = (this.croppedImage4.replace(/^data:image\/(png|jpg);base64,/, ''));
            const imageName = 'prodpic4.png';
            const imageBlob = this.dataURItoBlob(base64);
            this.imageFile4 = new File([imageBlob], imageName, { type: 'image/png' });
        }
        if(this.croppedImage5!= ""){
            raw_files.push(this.croppedImage5.replace(/^data:image\/(png|jpg);base64,/, ''));
            var base64 = (this.croppedImage5.replace(/^data:image\/(png|jpg);base64,/, ''));
            const imageName = 'prodpic5.png';
            const imageBlob = this.dataURItoBlob(base64);
            this.imageFile5 = new File([imageBlob], imageName, { type: 'image/png' });
        }
        // console.log(imgCount)

        if (a._value.warranty == "") a._value.warranty = 0;

        if(this.countryStatus == 'local'){
            
        var param = {
            name: a._value.name,
            meta_title: a._value.metaTitle,
            meta_keyword: a._value.metaKeyword,
            meta_description: a._value.metaDescription,
            category_id: a._value.category_1,
            sub_category_id: a._value.category_2,
            sub_sub_category_id: a._value.category_3,
            brand_id: a._value.brand,
            weight: a._value.weight,
            weight_of_gold: parseInt(a._value.weight_of_gold),
            sum_carat_of_gold: parseInt(a._value.sum_carat_of_gold),
            weight_of_gold_plus_diamond: parseInt(a._value.weight_of_gold_plus_diamond),
            packaging_size: parseInt(a._value.packaging_size),
            kadar: a._value.kadar,
            diameter: a._value.diameter,
            number_of_diamond: parseInt(a._value.number_of_diamond),
            diamond_color: a._value.diamond_color,
            diamond_clarity: a._value.diamond_clarity,
            stamp: a._value.stamp,
            certificate: a._value.certificate,
            dimension1: parseInt(a._value.dimension_x),
            dimension2: parseInt(a._value.dimension_y),
            dimension3: parseInt(a._value.dimension_z),
            classification_good: a._value.classification_good,
            // currency: 'IDR',
            // price: this.removeCommas(a._value.price),
            min_price: this.removeCommas(a._value.min_price),
            max_price: this.removeCommas(a._value.max_price),
            discount: (a._value.discount == "" ? 0 : a._value.discount),
            discount_type: (a._value.discount_type == "" ? 0 : a._value.discount_type),
            from_date: (a._value.discount_type == 0 ? null : a._value.discount_valid_from),
            to_date: (a._value.discount_type == 0 ? null : a._value.discount_valid_to),
            from_time: (a._value.discount_type == 0 ? null : a._value.from_time),
            to_time: (a._value.discount_type == 0 ? null : a._value.to_time),
            // stock: a._value.stock,
            warranty: a._value.warranty,
            warranty_period: parseInt(a._value.warranty_period),
            // attribute: this.attr_val,
            short_descriptions: a._value.short_desc,
            long_description: a._value.long_desc,
            whats_in_the_box: a._value.inside_box,
            // size: size_ids,
            size_guide: a._value.size_guide,
            min_order: a._value.minimumQty,
            min_price_usd: "",
            max_price_usd: "",
            hs_code: a._value.hs_code,
            // images: ["iVBORw0KGgoAAAANSUhEUgAAAAUAAAAFCAYAAACNbyblAAAAHElEQVQI12P4//8/w38GIAXDIBKE0DHxgljNBAAO9TXL0Y4OHwAAAABJRU5ErkJggg==","iVBORw0KGgoAAAANSUhEUgAAAAUAAAAFCAYAAACNbyblAAAAHElEQVQI12P4//8/w38GIAXDIBKE0DHxgljNBAAO9TXL0Y4OHwAAAABJRU5ErkJggg=="]
        }
        }
        else{
            
        var param = {
            name: a._value.name,
            meta_title: a._value.metaTitle,
            meta_keyword: a._value.metaKeyword,
            meta_description: a._value.metaDescription,
            category_id: a._value.category_1,
            sub_category_id: a._value.category_2,
            sub_sub_category_id: a._value.category_3,
            brand_id: a._value.brand,
            weight: a._value.weight,
            weight_of_gold: parseInt(a._value.weight_of_gold),
            sum_carat_of_gold: parseInt(a._value.sum_carat_of_gold),
            weight_of_gold_plus_diamond: parseInt(a._value.weight_of_gold_plus_diamond),
            packaging_size: parseInt(a._value.packaging_size),
            kadar: a._value.kadar,
            diameter: a._value.diameter,
            number_of_diamond: parseInt(a._value.number_of_diamond),
            diamond_color: a._value.diamond_color,
            diamond_clarity: a._value.diamond_clarity,
            stamp: a._value.stamp,
            certificate: a._value.certificate,
            dimension1: parseInt(a._value.dimension_x),
            dimension2: parseInt(a._value.dimension_y),
            dimension3: parseInt(a._value.dimension_z),
            classification_good: a._value.classification_good,
            // currency: 'IDR',
            // price: this.removeCommas(a._value.price),
            min_price: "",
            max_price: "",
            discount: (a._value.discount == "" ? 0 : a._value.discount),
            discount_type: (a._value.discount_type == "" ? 0 : a._value.discount_type),
            from_date: (a._value.discount_type == 0 ? null : a._value.discount_valid_from),
            to_date: (a._value.discount_type == 0 ? null : a._value.discount_valid_to),
            from_time: (a._value.discount_type == 0 ? null : a._value.from_time),
            to_time: (a._value.discount_type == 0 ? null : a._value.to_time),
            // stock: a._value.stock,
            warranty: a._value.warranty,
            warranty_period: parseInt(a._value.warranty_period),
            // attribute: this.attr_val,
            short_descriptions: a._value.short_desc,
            long_description: a._value.long_desc,
            whats_in_the_box: a._value.inside_box,
            // size: size_ids,
            size_guide: a._value.size_guide,
            min_order: a._value.minimumQty,
            min_price_usd: this.removeCommas(a._value.min_price),
            max_price_usd: this.removeCommas(a._value.max_price), 
            hs_code: a._value.hs_code,
            // images: ["iVBORw0KGgoAAAANSUhEUgAAAAUAAAAFCAYAAACNbyblAAAAHElEQVQI12P4//8/w38GIAXDIBKE0DHxgljNBAAO9TXL0Y4OHwAAAABJRU5ErkJggg==","iVBORw0KGgoAAAANSUhEUgAAAAUAAAAFCAYAAACNbyblAAAAHElEQVQI12P4//8/w38GIAXDIBKE0DHxgljNBAAO9TXL0Y4OHwAAAABJRU5ErkJggg=="]
        }

        }
        console.log('param',param);

        // var postData = {data:JSON.stringify(param),image_count:imgCount}
        // var postData = {data:JSON.stringify(param)}
        this.http.setToken(this.token);
            // console.log('param',param);
            // console.log('files',files);
        
        if($('#discount_type').val() == 0) {
            // if(Object.keys(param.attribute).length==0){
            //     this.popToast('error','Add product', 'Attribute is Required');
            // } 
             if (raw_files.length < 2){
                this.popToast('error','Add product', '2 image required');
                $(window).scrollTop($('#form1').offset().top);    
            }
             else {
                 
                const formData = new FormData(); 
                var parameterdata = JSON.stringify(param);
                formData.append("data", parameterdata);
                formData.append('msds_doc', this.selectedMsdsFile, this.selectedMsdsFile.name);
                formData.append('msds_doc_image', this.selectedMsdsImg, this.selectedMsdsImg.name);
                if(this.imageFile1){ 
                    formData.append('img1', this.imageFile1, this.imageFile1.name);
                }
                if(this.imageFile2){ 
                    formData.append('img2', this.imageFile2, this.imageFile2.name);
                }
                if(this.imageFile3){ 
                    formData.append('img3', this.imageFile3, this.imageFile3.name);
                }
                if(this.imageFile4){ 
                    formData.append('img4', this.imageFile4, this.imageFile4.name);
                }
                if(this.imageFile5){ 
                    formData.append('img5', this.imageFile5, this.imageFile5.name);
                }
                

                this.http.postBlob(apiDescriptor.url+'merchants/products/save',formData).subscribe(result => {
                    // console.log(result);
                    //   var d = JSON.parse(result);
                      // if (result.message == "Success create new record"){
                          if (submit_type == 'default'){
                            $('#save').prop('disabled', true);
                              this.router.navigateByUrl('manage-product');
                          }else if (submit_type == 'new'){
                              this.addProductForm.reset();
                              $('#save-new').prop('disabled', true);
                              window.location.reload();
                          }else if (submit_type == 'duplicate'){
                              // nothing to do
                          }
                          this.popToast('success','Add product','New prduct has been added');
                      // }else{
                      //     var d = JSON.parse(result['_body']);
                      //     this.popToast('error','Add product',d.message);
                      // }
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
        } 
        
        else {
            // if ($('#discount_valid_from').val() == '' || $('#discount_valid_to').val() == '' || $('#from_time').val() == '' || $('#to_time').val() == ''){
            //     $('#discount_valid_from').attr('required', true);
            //     $('#discount_valid_to').attr('required', true);
            //     $('#from_time').attr('required', true);
            //     $('#to_time').attr('required', true);
            //     this.popToast('error','Add product','Discount Date is required.');
            // } else 
            // if (Object.keys(param.attribute).length==0) {
            //     this.popToast('error','Add product', 'Attribute is Required');
            // } else 
            if (raw_files.length < 2){
                this.popToast('error','Add product', '2 image required');
                $(window).scrollTop($('#prodimg').offset().top);
                this.buttonLoader = false;
                this.buttonLoaderNew = false;
                this.buttonLoaderNew = false;
            }
            else {
                const formData = new FormData(); 
                var parameterdata = JSON.stringify(param);
                // var checkupl = '{"name":"Teh Celup Sosro 20 pcs","meta_title":"Teh Celup Sosro 20 pcs","meta_keyword":"Teh Celup Sosro 20 pcs","meta_description":"<p>Teh Celup Sosro 20 pcs</p>\\n","category_id":"201","sub_category_id":"","sub_sub_category_id":"","brand_id":"","weight":200,"weight_of_gold":null,"sum_carat_of_gold":null,"weight_of_gold_plus_diamond":null,"kadar":"","diameter":"","number_of_diamond":null,"diamond_color":"","diamond_clarity":"","stamp":"","certificate":"","dimension1":null,"dimension2":null,"dimension3":null,"min_price":"150000","max_price":"200000","discount":0,"discount_type":0,"from_date":null,"to_date":null,"from_time":null,"to_time":null,"warranty":0,"warranty_period":null,"short_description":["asdasd"],"long_description":"<p>asdasd</p>\\n","whats_in_the_box":"asda","size_guide":"<p>asdasd</p>\\n","min_order": 25,"min_price_usd":2,"max_price_usd": 5, "hs_code": "hscode","images":["iVBORw0KGgoAAAANSUhEUgAAAAUAAAAFCAYAAACNbyblAAAAHElEQVQI12P4//8/w38GIAXDIBKE0DHxgljNBAAO9TXL0Y4OHwAAAABJRU5ErkJggg==","iVBORw0KGgoAAAANSUhEUgAAAAUAAAAFCAYAAACNbyblAAAAHElEQVQI12P4//8/w38GIAXDIBKE0DHxgljNBAAO9TXL0Y4OHwAAAABJRU5ErkJggg=="]}'
                // console.log("checkupl", checkupl);
                console.log("paramdata",parameterdata); 
                formData.append("data", parameterdata);
                formData.append('msds_doc', this.selectedMsdsFile, this.selectedMsdsFile.name);
                formData.append('msds_doc_image', this.selectedMsdsImg, this.selectedMsdsImg.name);
                if(this.imageFile1){ 
                    formData.append('img1', this.imageFile1, this.imageFile1.name);
                }
                if(this.imageFile2){ 
                    formData.append('img2', this.imageFile2, this.imageFile2.name);
                }
                if(this.imageFile3){ 
                    formData.append('img3', this.imageFile3, this.imageFile3.name);
                }
                if(this.imageFile4){ 
                    formData.append('img4', this.imageFile4, this.imageFile4.name);
                }
                if(this.imageFile5){ 
                    formData.append('img5', this.imageFile5, this.imageFile5.name);
                }
                this.http.postBlob(apiDescriptor.url+'merchants/products/save',formData).subscribe(result => {
                    // console.log(result);
                    //   var d = JSON.parse(result);
                      // if (result.message == "Success create new record"){
                          if (submit_type == 'default'){
                            $('#save').prop('disabled', true);
                              this.router.navigateByUrl('manage-product');
                              this.buttonLoader = false;
                          }else if (submit_type == 'new'){
                            $('#save-new').prop('disabled', true);
                              this.addProductForm.reset();
                              window.location.reload();
                              this.buttonLoaderNew = false;
                          }else if (submit_type == 'duplicate'){
                            this.buttonLoaderDupli = false;
                          }
                          this.popToast('success','Add product','New prduct has been added');
                      // }else{
                      //     var d = JSON.parse(result['_body']);
                      //     this.popToast('error','Add product',d.message);
                      // }
                  },
                  error => {
                      console.log(error);
                      var d = JSON.parse(error['_body']);
                      this.popToast('error','Add product','An error occured. ' + d.message);
                      this.buttonLoader = false;
                      this.buttonLoaderNew = false;
                      this.buttonLoaderDupli = false;
                      $('#save').prop('disabled', false);
                      $('#save-new').prop('disabled', false);
                      $('#save-duplicate').prop('disabled', false);
                  });
            }
        }    

        
    
    }
    else{
            this.popToast('error','Add product', 'Please Input all remaining fields');
            this.buttonLoader = false;
        }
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
