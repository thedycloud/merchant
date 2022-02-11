import { Component, OnInit, OnDestroy } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ToasterContainerComponent, ToasterService } from 'angular2-toaster';
import { start } from 'repl';

import {CookieService} from 'angular2-cookie/core';

declare var require:(any);
declare var $:any;


@Component({
    selector: 'edit-product',
    template: require('./edit.view.html')
})
export class EditProductComponent implements OnInit, OnDestroy {
    private toasterService: ToasterService;
    private id: any;
    private product: any = {};

    editProductForm: FormGroup;
    sub: any;
    token: string = '';

    categories1: any[] = [];
    categories1Selected: string = '';
    categories2: any[] = [];
    categories2Selected: string = '';
    categories3: any[] = [];
    categories3Selected: string = '';

    discount_valid_from: string = '';
    discount_valid_to: string = '';

    brands: any[];
    sizes: any[] = [];
    list_sizes: any[];

    prodAttr: any[] = [];
    prodAttrSelected: string = '';
    prodAttrVal: any[] = [];
    prodAttrValSelected: string = '';
    countryStatus: any ;
    
    buttonLoader: boolean = false;

    
    imageFile1: File = null;
    imageFile2: File = null;
    imageFile3: File = null;
    imageFile4: File = null;
    imageFile5: File = null;

    private subscription: Subscription;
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
     productImages: any[] = [];
     productAttr: any[] = [];
     productSizes: any[] = [];

     meta_keyword: any;
     meta_description: any;
     meta_title: any;
     min_price: any;
     max_price: any;

     imgCount: number = 0;

     
    selectedMsdsFile: File = null;
    selectedMsdsImg: File = null;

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
    croppedImage1Url: any = '';
    croppedImage2Url: any = '';
    croppedImage3Url: any = '';
    croppedImage4Url: any = '';
    croppedImage5Url: any = '';
    classificationGoods = ['Non DG / Non Dangerous Goods', 'DG / Dangerous Goods'];




     regAttr: any[] = [];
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
        this.sub = this.route.params.subscribe(params => {
            this.id = params['id'];
            // console.log('edit_id',this.id);
        });
        this.setCategory1();
        // console.log(this.categories1);

        this.http.get(apiDescriptor.url+'merchants/products/'+ this.id).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                var dt = d.data;
                console.log('product',dt);
                this.product.name = dt.name;
                this.product.metaTitle = dt.meta_title;
                this.product.metaKeyword = dt.meta_keyword;
                this.product.metaDescription = dt.meta_description;
                // this.product.brand = dt.brand.id;
                // this.product.currency = dt.currency;
                // this.product.price = this.addCommas(dt.price);
                // this.product.discount_type = dt.discount_type;
                
                // this.product.discount_valid_to = (arrayTo[1]+'/'+arrayTo[0]+'/'+arrayTo[2]);
                // this.product.discount_valid_from = (arrayFrom[1]+'/'+arrayFrom[0]+'/'+arrayFrom[2]);
                
                // if((dt.discount_active_from_s != '') && (dt.discount_active_to_s != '')){     
                    //     var arrayFrom = dt.discount_active_from_s.split('/');  
                    //     var arrayTo = dt.discount_active_to_s.split('/');
                    //     var dateFrom = new Date(dt.discount_active_from);  
                    //     var dateTo = new Date(dt.discount_active_to);
                    
                    //     $('#discount_valid_from').datepicker('setDate', new Date(arrayFrom[1]+'/'+arrayFrom[0]+'/'+arrayFrom[2]));
                    //     $('#discount_valid_to').datepicker('setDate', new Date(arrayTo[1]+'/'+arrayTo[0]+'/'+arrayTo[2]));
                    //     this.product.from_time = (dateFrom.getHours()+":"+("0" + dateFrom.getMinutes()).substr(-2));
                    //     this.product.to_time = (dateTo.getHours()+":"+("0" + dateTo.getMinutes()).substr(-2));
                    //     console.log(dateFrom);
                    // }
                    // if(this.product.discount_type == 0){
                        //     $('#discount-period').hide();
                        //     $('#discount').val('');
                //     $('#discount').removeAttr('maxlength');
                //     $('#discount').attr('disabled', true);
                //     $('#discount_valid_from').attr('disabled', true);
                //     $('#discount_valid_to').attr('disabled', true);
                //     $('#from_time').attr('disabled', true);
                //     $('#to_time').attr('disabled', true);
                //     this.product.discount = 0;
                // } else {
                    //     $('#discount-period').show();
                    //     $('#discount_valid_from').attr('disabled', false);
                    //     $('#discount_valid_to').attr('disabled', false);
                    //     $('#from_time').attr('disabled', false);
                    //     $('#to_time').attr('disabled', false);
                    //     this.product.discount = dt.discount;
                    // }
                    // this.product.weight_type = 'gram';
                    this.product.weight = dt.product_details[0].weight;
                    this.product.min_order = dt.min_order;
                    this.product.msds_doc_url = dt.msds_doc_url;
                    this.product.msds_doc_image_url = dt.msds_doc_image_url;
                    this.product.dimension_x = dt.product_details[0].dimension_x;
                    this.product.dimension_y = dt.product_details[0].dimension_y;
                    this.product.dimension_z = dt.product_details[0].dimension_z;
                    // this.product.diameter = dt.product_details[0].diameter;
                    // this.product.number_of_diamond = dt.product_details[0].number_of_diamond;
                    // this.product.diamond_color = dt.product_details[0].diamond_color;
                    // this.product.diamond_clarity = dt.product_details[0].diamond_clarity;
                    // this.product.stamp = dt.product_details[0].stamp;
                    // this.product.kadar = dt.product_details[0].kadar;
                    // this.product.weight_of_gold = dt.product_details[0].weight_of_gold;
                    // this.product.sum_carat_of_gold = dt.product_details[0].sum_carat_of_gold;
                    // this.product.weight_of_gold_plus_diamond = dt.product_details[0].weight_of_gold_plus_diamond;
                    this.product.packaging_size = dt.packaging_size;
                    // this.product.certificate = dt.product_details[0].certificate;

                    this.product.short_desc = dt.short_descriptions;

                    this.product.long_desc = dt.product_details[0].description;
                    this.product.size_guide = dt.product_details[0].size_guide;
                    this.product.inside_box = dt.product_details[0].what_in_the_box;
                    // this.product.warranty = dt.product_details[0].warranty_type;
                    // this.product.warranty_period = dt.product_details[0].warranty_period;
                    this.product.category_1 = '';
                    this.product.category_2 = '';
                    this.product.category_3 = '';
                    this.product.max_price = dt.max_price;
                    this.product.min_price = dt.min_price;
                    this.product.min_price_usd = dt.min_price_usd;
                    this.product.max_price_usd = dt.max_price_usd;
                    this.product.hs_code = dt.hs_code;
                    this.productImages = dt.product_details[0].product_images;
                    this.categories1Selected = dt.categories1[0].id;
                    if(dt.categories2[0]){
                    this.categories2Selected = dt.categories2[0].id;
                    }
                    if(dt.categories[0]){
                    this.categories3Selected = dt.categories[0].id;
                    }
                    
                    this.product.classification_good = dt.classification_good;
                    console.log("class",this.product.classification_good);
                    this.patchFormClass(this.product.classification_good)
                // this.productAttr = dt.product_details[0].attributes_s;
            }
        });

        //get api with token
        // this.http.get(apiDescriptor.url+'merchants/products/attributes').subscribe(result => {
        //     if (result.status == 200){
        //         var d = JSON.parse(result['_body'])
        //         this.prodAttr = [];
        //         // this.prodAttr = d.data;
        // // console.log('attr_val',this.attr_val);
        // // console.log('prod_attr',this.prodAttr);
        //         for (var i=0;i<d.data.length;i++){
        //             if(d.data[i].name != "Operating System" &&
        //                 d.data[i].name != "Others" &&
        //                 d.data[i].name != "screen size (inches)" &&
        //                 d.data[i].name != "storage capacity"){
        //                 this.prodAttr.push({id:d.data[i].id,name:d.data[i].name});
        //                 this.setAttrVal2(d.data[i].id);
        //                 // this.attr_val[d.data[i].id] = "";
        //             }
        //             // this.prodAttr.push({id:d.data[i].id,name:d.data[i].name});
        //             // this.setAttrVal2(d.data[i].id);
        //             // this.attr_val[d.data[i].id] = "";
        //         }
        //     }
        // });


        //get api without token
        this.http.setToken('');
        this.editProductForm = new FormGroup({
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
            discount_valid_from: new FormControl(''),
            discount_valid_to: new FormControl(''),
            from_time: new FormControl(''),
            to_time: new FormControl(''),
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
            packaging_size: new FormControl('', [Validators.required]),
            // weight_type: new FormControl('', [Validators.required]),
            weight: new FormControl('', [Validators.required]),
            dimension_x: new FormControl('', [Validators.required]),
            dimension_y: new FormControl('', [Validators.required]),
            dimension_z: new FormControl('', [Validators.required]),
          //   stock: new FormControl('', [Validators.required]),
            short_desc: new FormControl('', [Validators.required]),
            long_desc: new FormControl('', [Validators.required]),
            size_guide: new FormControl('', [Validators.required]),
            warranty: new FormControl(''),
            warranty_period: new FormControl(''),
            inside_box: new FormControl('', [Validators.required]),
            // prod_attributes: new FormControl('', [Validators.required]),
            // prod_attributes_val: new FormControl('', [Validators.required]),
            minimumQty: new FormControl('', [Validators.required]),
            msdsdocfile: new FormControl(''),
            msdsdocimage: new FormControl(''),
            hs_code: new FormControl('', [Validators.required]),
            classification_good: new FormControl('', [Validators.required]),
        });

        
        var country = this.cookieServices.get('merchant_country_id');
        if(country == '100'){
            this.countryStatus = "local";
        }
        else{
            this.countryStatus = "international";
        }
        console.log("countryStatus", this.countryStatus);

        this.list_sizes = [];
        this.http.get(apiDescriptor.url+'users/cms/size').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.list_sizes = d.data;
                // console.log('list_sizes',this.productSizes);
            }
        });
        // this.categories1 = [];
        // this.category = [];
        // this.http.get(apiDescriptor.url+'users/cms/categories').subscribe(result => {
        //     if (result.status == 200){
        //         var d = JSON.parse(result['_body'])
        //         this.category = d.data;
        //         this.setCategory1();
        //         console.log('cats',this.category);
        //         this.setCategory2(this.categories1Selected);
        //         console.log('cat2',this.category);
        //         // this.setCategory3(this.categories2Selected);
        //     }
        // });
        this.getListCat1();


        // this.http.get(apiDescriptor.url+'users/cms/brand/all').subscribe(result => {
        //     if (result.status == 200){
        //         var d = JSON.parse(result['_body'])
        //         this.brands = [];
        //         for (var i=0;i<d.data.length;i++){
        //             this.brands.push({id:d.data[i].id,name:d.data[i].name});
        //         }
        //     }
        // });
        this.clearImgCroppedContainer();
        this.setDiscountValid();

    }

    checkDiscount(){
        $('#discount-period').hide();
        if($('#discount_type').val() == 1){
            $('#discount-period').show();
            if($('#discount').val() > parseInt(($('#price').val()).replace(/\,/g,""))){
                $('#discount').val(parseInt(($('#price').val()).replace(/\,/g,"")));
            }
            $('#discount_valid_from').attr('disabled', false);
            $('#discount_valid_to').attr('disabled', false);
            $('#from_time').attr('disabled', false);
            $('#to_time').attr('disabled', false);
        } else if($('#discount_type').val() == 2){
            $('#discount-period').show();
            $('#discount').attr('maxlength', 2);
            $('#discount').val($('#discount').val().slice(0, 2));
            $('#discount').removeAttr('max');
            $('#discount').attr('disabled', false);
            $('#discount_valid_from').attr('disabled', false);
            $('#discount_valid_to').attr('disabled', false);
            $('#from_time').attr('disabled', false);
            $('#to_time').attr('disabled', false);
        } else {
            $('#discount-period').hide();
            $('#discount').val('');
            $('#discount').removeAttr('maxlength');
            $('#discount').attr('disabled', true);
            $('#discount_valid_from').attr('disabled', true);
            $('#discount_valid_to').attr('disabled', true);
            $('#from_time').attr('disabled', true);
            $('#to_time').attr('disabled', true);
            this.product.discount = 0;
        }
    }

    handleFile(event,fieldname) {
        if(fieldname == 'msdsdocfile'){
            this.selectedMsdsFile = <File>event.target.files[0];
        }

        if(fieldname == 'msdsdocimage'){
        this.selectedMsdsImg = <File>event.target.files[0];
        }
    }

    popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }
    
    changeValidators(){
        this.editProductForm.get('hs_code').setValidators(null);
        this.editProductForm.get('hs_code').setErrors(null)
        this.editProductForm.get('hs_code').updateValueAndValidity();
    }


    public assignSizes(){
        // console.log(this.productSizes);
        for (let c of this.productSizes) {
            this.sizes[c.id] = c.id;
        };
    }

    fileChangeEvent1(event: any, imgid): void {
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
                        $('.crop-container1').show();
                        $('#img-cropped1').show();
                        this.imageChangedEvent1 = event;
                        $('#' + imgid).hide();
                    } else {
                        this.popToast("warning", "Image", "File resolution too big or small, please select a file that have a resolution at 600x600");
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
                        this.popToast("warning", "Image", "File resolution too big or small, please select a file that have a resolution at 600x600");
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

                    console.log(event)
                    if((imgHeight >= 250 && imgHeight <= 2000 ) && (imgWidth >= 250 && imgWidth <= 2000)) {
                        this.clearCropContainer();
                        $('.crop-container3').show();
                        $('#img-cropped3').show();
                        this.imageChangedEvent3 = event;
                        $('#' + imgid).hide();
                    } else {
                        this.popToast("warning", "Image", "File resolution too big or small, please select a file that have a resolution at 600x600");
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
                        this.popToast("warning", "Image", "File resolution too big or small, please select a file that have a resolution at 600x600");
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
                        this.popToast("warning", "Image", "File resolution too big or small, please select a file that have a resolution at 600x600");
                    }
                }
            }
        }
    }

    imageCropped1(image: string) {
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

    addCommas(nStr: string)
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
    removeCommas(nStr: string)
    {
        nStr = nStr.replace(/\,/g,"");
        return nStr ;
    }

    public onAmountChange(pricetype:string ,amount: string) {  
        // explicitly update state (one way data flow)
        // console.log(amount);
        if(pricetype == 'min_price'){
            this.min_price = this.addCommas(amount);
        }

        if(pricetype == 'max_price'){
            this.max_price = this.addCommas(amount);
        }

    }
    public onAmountFocus(pricetype:string, amount: string) {  
        // console.log(amount);

        if(pricetype == 'min_price'){
            this.min_price = this.removeCommas(amount);
        }

        if(pricetype == 'max_price'){
            this.max_price = this.removeCommas(amount);
        }
    }
    fillInMetaKeyword(amount: string) {
        // console.log(amount);
        this.meta_keyword = amount;
    }
    fillInMetaDesc(amount: string) {
        // console.log(amount);
        this.meta_description = amount;
        // console.log('txt',amount.editor._.data);
    }
    fillInMetaTitle(amount: string) {
        // console.log(amount);
        this.meta_title = amount;
        // console.log('txt',amount.editor._.data);
    }

    // private loadAttr(){
    //     for (var i=0;i<this.productAttr.length;i++){
    //         this.attr_val[this.productAttr[i].group_attribute_id] = this.productAttr[i].attribute_id;
    //         // this.attr_val2[this.productAttr[i].group_attribute_id] = this.productAttr[i].attribute_id;
    //     }
    //     // console.log('attr_val2',this.attr_val2);
    // }

    private toDataURL(url,comp,ind, callback) {
      var xhr = new XMLHttpRequest();
      xhr.onload = function() {
        var reader = new FileReader();
        reader.onloadend = () => {
            if(ind == 1) console.log("edited", reader.result);
            else if(ind == 2) comp.croppedImage2 = reader.result;
            else if(ind == 3) comp.croppedImage3 = reader.result;
            else if(ind == 4) comp.croppedImage4 = reader.result;
            else if(ind == 5) comp.croppedImage5 = reader.result;
          // callback(reader.result);
          callback(comp);
        }
        reader.readAsDataURL(xhr.response);
      };
      xhr.open('GET', url);
      xhr.responseType = 'blob';
      xhr.send();
      console.log("edited", this.croppedImage3);
    }


    private loadProductImages(){
        for (var i=0;i<this.productImages.length;i++){
            if(this.productImages[i].thumbnail_image_url != ""){
                if(i==0) {
                    var imgUrl = '';
                    this.url1 = this.productImages[i].thumbnail_image_url;
                    this.croppedImage1 = this.productImages[i].thumbnail_image_url;
                    // this.toDataURL(this.url1,this,'1', function(dataUrl) {
                    // })
                }
                else if(i==1) {
                    let imgUrl = '';
                    this.url2 = this.productImages[i].thumbnail_image_url;
                    this.croppedImage2 = this.productImages[i].thumbnail_image_url;
                    // this.toDataURL(this.url2,this,'2', function(dataUrl) {
                    // })
                }
                else if(i==2) {
                    let imgUrl = '';
                    this.url3 = this.productImages[i].thumbnail_image_url;
                    this.croppedImage3 = this.productImages[i].thumbnail_image_url;
                    // this.toDataURL(this.url3,this,'3', function(dataUrl) {
                    // })
                }
                else if(i==3) {
                    let imgUrl = '';
                    this.url4 = this.productImages[i].thumbnail_image_url;
                    this.croppedImage4 = this.productImages[i].thumbnail_image_url;
                    // this.toDataURL(this.url4,this,'4', function(dataUrl) {
                    // })
                }
                else if(i==4) {
                    let imgUrl = '';
                    this.url5 = this.productImages[i].thumbnail_image_url;
                    this.croppedImage5 = this.productImages[i].thumbnail_image_url;
                    // this.toDataURL(this.url5,this,'5', function(dataUrl) {
                    // })
                }
            }
        }
    }

    private getListCat1(){
        this.category = []
        this.http.get(apiDescriptor.url+'users/cms/categories').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.category = d.data;
                this.setCategory1();
                this.setCategory2(this.categories1Selected);
                this.setCategory3(this.categories2Selected);
                this.patchForm();
            }
        });
    }


    private patchForm() {
      this.editProductForm.patchValue({
        category_1: this.categories1Selected,
        category_2: this.categories2Selected,
        category_3: this.categories3Selected
    });
      // this.attr_val{1} = 5;
      this.loadProductImages();
    //   this.loadAttr();
    }

    private patchFormClass(a) {
        this.editProductForm.patchValue({
            classification_good: a,
      });
        // this.attr_val{1} = 5;
        this.loadProductImages();
      //   this.loadAttr();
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

    // private setAttrVal(a){
    //   // var user = this.user;
    //     this.http.setToken(this.token);
    //     this.http.get(apiDescriptor.url+'merchants/products/attributes/'+this.attr_name.id).subscribe(result => {
    //         if (result.status == 200){
    //             var d = JSON.parse(result['_body'])
    //             this.prodAttrVal = [];
    //             for (var i=0;i<d.data.length;i++){
    //                 this.prodAttrVal.push({id:d.data[i].id,name:d.data[i].name});
    //             }
    //         }
    //     });
    // }

    private setAttrVal2(a){
      // var user = this.user;
        this.http.setToken(this.token);
        this.http.get(apiDescriptor.url+'merchants/products/attributes/'+a).subscribe(result => {
            if (result.status == 200){
                // this.attr_val2[a] = "";
                var d = JSON.parse(result['_body'])
                // this.prodAttrVal = [];
                for (var i=0;i<this.prodAttr.length;i++){
                    if(a == this.prodAttr[i].id){
                        this.prodAttr[i]['data'] = d.data;
                        // this.attr_val2[a] = "";
                        // this.prodAttrVal.push({id:d.data[i].id,name:d.data[i].name});
                    }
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
        
                // this.editProductForm.controls['discount_type'].setValue(0);
                // $('#discount').attr('disabled', true);
        
                //Validate Discount
                $('#discount').keyup(function(e){ 
                    if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
                        return false;
                    } 
                    this.value = this.value.replace(/[^0-9\.]/g,'');
                });
        
                //Validate Discount Type
                $('#discount_type').change(function(e){ 
                    if($('#discount_type').val() == 2){
                        $('#discount').val('');
                        $('#discount').attr('maxlength', 2);
                        $('#discount').attr('disabled', false);
                        $('#discount').removeAttr('max');
                    } else if ($('#discount_type').val() == 1){
                        $('#discount').val('');
                        $('#discount').attr('maxlength', 13);
                        $('#discount').attr({
                            "max" : parseInt(($('#price').val()).replace(/\,/g,""))
                        });
                        $('#discount').attr('disabled', false);
                    } else if($('#discount_type').val() == 0 || $('#discount_type').val() == ''){
                        $('#discount').val('');
                        $('#discount').removeAttr('maxlength');
                        $('#discount').attr('disabled', true);
                    }
                });
    }

    // private fetchAttribute(){
    //     this.http.setToken(this.token);
    //     this.http.get(apiDescriptor.url+'merchants/products/attributes/').subscribe(result => {
    //         if (result.status == 200){
    //             var d = JSON.parse(result['_body'])
    //             // this.prodAttrVal = [];
    //             for (var i=0;i<this.prodAttr.length;i++){
    //                 if(a == this.prodAttr[i].id){
    //                     this.prodAttr[i]['data'] = d.data;
    //                     // this.prodAttrVal.push({id:d.data[i].id,name:d.data[i].name});
    //                 }
    //             }

    //         }
    //     });
    // }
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
    edit_product(a){
        
        this.buttonLoader = true;
        if(this.countryStatus == 'local'){
            this.changeValidators();
        }
        console.log("validitas",this.editProductForm);
        console.log("validitas",this.editProductForm.valid);
        if(this.editProductForm.valid){
        this.http.setToken(this.token);
        a._value.discount_valid_from = $('#discount_valid_from').val();
        a._value.discount_valid_to = $('#discount_valid_to').val();
        a._value.from_time = $('#from_time').val();
        a._value.to_time = $('#to_time').val();
        var objAttr = this.attr_val;
        // console.log('attr_val',this.attr_val);
        // for (var key in objAttr) {
        //   if (objAttr.hasOwnProperty(key)) {
        //     if(objAttr[key] == undefined || objAttr[key] == ""){
        //       delete objAttr[key];
        //     }
        //   }
        // }

        // console.log('attr_val2',this.attr_val2);
        // console.log('obj_attr',objAttr);


        var objSizes = this.sizes;
        var size_ids = [];
        for (var key in objSizes) {
          if (objSizes.hasOwnProperty(key)) {
            if(objSizes[key] != undefined && objSizes[key] != ""){
              size_ids.push(key);
            }
          }
        };

        var raw_files = [];
        if((this.croppedImage1.includes("https://")) || (this.croppedImage1.includes("http://"))) {
            console.log("croppedImage check",this.croppedImage1);
            this.croppedImage1Url = this.croppedImage1;
            console.log("in1");
        } else if(this.croppedImage1 != ""){
            raw_files.push(this.croppedImage1.replace(/^data:image\/(png|jpg);base64,/, ''));
            var base64 = (this.croppedImage1.replace(/^data:image\/(png|jpg);base64,/, ''));
            const imageName = 'prodpic1.png';
            const imageBlob = this.dataURItoBlob(base64);
            this.imageFile1 = new File([imageBlob], imageName, { type: 'image/png' });
        } else {
            this.imageFile1 = this.imageFile1;
        }

        if((this.croppedImage2.includes("https://")) || (this.croppedImage2.includes("http://"))) {
            this.imageFile2 = this.imageFile2;
            this.croppedImage2Url = this.croppedImage2;
        } else if(this.croppedImage2 != ""){
            raw_files.push(this.croppedImage2.replace(/^data:image\/(png|jpg);base64,/, ''));
            var base64 = (this.croppedImage2.replace(/^data:image\/(png|jpg);base64,/, ''));
            const imageName = 'prodpic2.png';
            const imageBlob = this.dataURItoBlob(base64);
            this.imageFile2 = new File([imageBlob], imageName, { type: 'image/png' });
        } else {
            this.imageFile2 = this.imageFile2;
        }

        if((this.croppedImage3.includes("https://")) || (this.croppedImage3.includes("http://"))) {
            this.imageFile3 = this.imageFile3;
            this.croppedImage3Url = this.croppedImage3;
        } else if(this.croppedImage3 != ""){
            raw_files.push(this.croppedImage3.replace(/^data:image\/(png|jpg);base64,/, ''));
            var base64 = (this.croppedImage3.replace(/^data:image\/(png|jpg);base64,/, ''));
            const imageName = 'prodpic3.png';
            const imageBlob = this.dataURItoBlob(base64);
            this.imageFile3 = new File([imageBlob], imageName, { type: 'image/png' });
        } else {
            this.imageFile3 = this.imageFile3;
        }
        
        if((this.croppedImage4.includes("https://")) || (this.croppedImage4.includes("http://"))) {
            this.imageFile4 = null;
            this.croppedImage4Url = this.croppedImage4;
        } else if(this.croppedImage4 != ""){
            raw_files.push(this.croppedImage4.replace(/^data:image\/(png|jpg);base64,/, ''));var base64 = (this.croppedImage4.replace(/^data:image\/(png|jpg);base64,/, ''));
            const imageName = 'prodpic4.png';
            const imageBlob = this.dataURItoBlob(base64);
            this.imageFile4 = new File([imageBlob], imageName, { type: 'image/png' });
        } else {
            this.imageFile4 = this.imageFile4;
        }

        if((this.croppedImage5.includes("https://")) || (this.croppedImage5.includes("http://"))) {
            this.imageFile5 = null;
            this.croppedImage5Url = this.croppedImage5;
        } else if(this.croppedImage5 != ""){
            raw_files.push(this.croppedImage5.replace(/^data:image\/(png|jpg);base64,/, ''));
            var base64 = (this.croppedImage5.replace(/^data:image\/(png|jpg);base64,/, ''));
            const imageName = 'prodpic5.png';
            const imageBlob = this.dataURItoBlob(base64);
            this.imageFile5 = new File([imageBlob], imageName, { type: 'image/png' });
        } else {
            this.imageFile5 = this.imageFile5;
        }

        if (a._value.warranty == "") a._value.warranty = 0;
        // console.log(objAttr);
        if(this.countryStatus == 'local'){
        var param = {
            id: this.id,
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
            // currency: 'IDR',
            // price: this.removeCommas(a._value.price),
            min_price: a._value.min_price,
            max_price: a._value.max_price,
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
            min_price_usd: null,
            max_price_usd: null,
            hs_code: a._value.hs_code,
            classification_good: a._value.classification_good
            // images: raw_files
        }
        }

        else{
                var param = {
                    id: this.id,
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
                    // currency: 'IDR',
                    // price: this.removeCommas(a._value.price),
                    min_price: null,
                    max_price: null,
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
                    min_price_usd: a._value.min_price,
                    max_price_usd: a._value.max_price,
                    hs_code: a._value.hs_code,
                    classification_good: a._value.classification_good
                    // images: raw_files
                }
        }


        // var imgCount = 0;
        // var files = [];
        // console.log('params',param);
        // for (var i=1;i<6;i++){
        //     if (this['url'+i]!='assets/img/icon-upload-mainimg.png' && this['url'+i] != 'assets/img/icon-upload.png' && this['url'+i] != this.productImages[(i-1)].thumbnail_image_url){
        //         imgCount++;
        //         files.push(this['elmurl'+i]);
        //     }
        // }
        // console.log(imgCount)
        // var postData = {data:JSON.stringify(param),image_count:imgCount}
        this.http.setToken(this.token);
        console.log('param',param);

        if($('#discount_type').val() == 0) {
            if (raw_files.length < 2){
                this.popToast('error','Add product', '2 image required');
                $(window).scrollTop($('#form1').offset().top); 
                this.buttonLoader = false;   
            }
            // else if (Object.keys(param.attribute).length==0) {
            //     this.popToast('error','Add product', 'Attribute is Required');
            // }
             else {
                const formData = new FormData(); 
                var parameterdata = JSON.stringify(param);
                formData.append("data", parameterdata);
                if(this.selectedMsdsFile){
                formData.append('msds_doc', this.selectedMsdsFile, this.selectedMsdsFile.name);
                }
                if(this.selectedMsdsImg){
                formData.append('msds_doc_image', this.selectedMsdsImg, this.selectedMsdsImg.name);
                }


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
                this.http.patchBlob(apiDescriptor.url+'merchants/products/update',formData).subscribe(result => {
                    $('#edit-product').prop('disabled', true);
                    this.router.navigateByUrl('manage-product');
                    this.popToast('success','Success Edit product','Please wait for admin approval');
                    this.buttonLoader = false;
                },
                error => {
                    var d = JSON.parse(error['_body']);
                    $('#edit-product').prop('disabled', false);
                    this.popToast('error','Edit product','An error occured. ' + d.message);
                    this.buttonLoader = false;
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
            // if (raw_files.length < 2){
            //     this.popToast('error','Edit product', '2 image required');
            //     $(window).scrollTop($('#form1').offset().top);    
            // // }else if (Object.keys(param.attribute).length==0) {
            // //     this.popToast('error','Edit product', 'Attribute is Required');
            // } 
                const formData = new FormData(); 
                var parameterdata = JSON.stringify(param);
                formData.append("data", parameterdata);
                if(this.selectedMsdsFile){
                    formData.append('msds_doc', this.selectedMsdsFile, this.selectedMsdsFile.name);
                }
                if(this.selectedMsdsImg){
                    formData.append('msds_doc_image', this.selectedMsdsImg, this.selectedMsdsImg.name);
                }
                if(this.selectedMsdsFile){
                    formData.append('msds_doc', this.selectedMsdsFile, this.selectedMsdsFile.name);
                    }
                    if(this.selectedMsdsImg){
                    formData.append('msds_doc_image', this.selectedMsdsImg, this.selectedMsdsImg.name);
                    }
    
    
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
                    
                    if(this.croppedImage1Url){ 
                        formData.append('img1url', this.croppedImage1Url);
                    }
                    if(this.croppedImage2Url){ 
                        formData.append('img2url', this.croppedImage2Url);
                    }
                    if(this.croppedImage3Url){ 
                        formData.append('img3url', this.croppedImage3Url);
                    }
                    if(this.croppedImage4Url){ 
                        formData.append('img4url', this.croppedImage4Url);
                    }
                    if(this.croppedImage5Url){ 
                        formData.append('img5url', this.croppedImage5Url);
                    }
                    
                    
                this.http.patchBlob(apiDescriptor.url+'merchants/products/update',formData).subscribe(result => {
                    $('#edit-product').prop('disabled', true);
                    this.router.navigateByUrl('manage-product');
                    this.buttonLoader = false;
                    this.popToast('success','Success Edit product','Please wait for admin approval');
                },
                error => {
                    var d = JSON.parse(error['_body']);
                    $('#edit-product').prop('disabled', false);
                    this.popToast('error','Edit product','An error occured. ' + d.message);
                    this.buttonLoader = false;

                });
            
        }  
    }
    else{
        this.popToast('error','Add product', 'Please Input all remaining fields');
        this.buttonLoader = false;
    }

        
    }
    // ru(event,type) {

    //     if (event.target.files && event.target.files[0]) {
    //          this['elm'+type] = event.srcElement.files
    //          var reader = new FileReader();

    //          reader.onload = (event:any) => {
    //              this[type] = event.target.result;
    //          }

    //          reader.readAsDataURL(event.target.files[0]);
    //     }
    // }

    ngAfterViewInit(){


        // $("#edit-product").one('click', function (event) {  
        //     event.preventDefault();
        //     //do something
        //     $(this).prop('disabled', true);
        // });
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
        // $('#discount_valid_from').datepicker({
        //   locale: {
        //     format: 'YYYY-MM-DD'
        //   }
        // });

        // $('#discount_valid_to').datepicker({
        //   locale: {
        //     format: 'YYYY-MM-DD'
        //   }
        // });

    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

    // Validate Discount
    setDiscountValid(){
        var start = $('#discount_valid_from').datepicker('getDate');
        var datenow = new Date();
        $('#discount_valid_from').datepicker({
            startDate : datenow,
            setDate : start,
        // update "toDate" defaults whenever "fromDate" changes
        }).on('changeDate', function(){
            // set the "toDate" start to not be later than "fromDate" ends:
            $('#discount_valid_to').datepicker('setStartDate', new Date($(this).val()));
        }); 
        
        $('#discount_valid_to').datepicker({
            startDate : datenow,
        // update "fromDate" defaults whenever "toDate" changes
        }).on('changeDate', function(){
            // set the "fromDate" end to not be later than "toDate" starts:
            $('#discount_valid_from').datepicker('setEndDate', new Date($(this).val()));
        });

    }

}
