import { Component, OnInit, OnDestroy } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, FormArray, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ToasterContainerComponent, ToasterService} from 'angular2-toaster';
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
export class AddProductVarianceComponent implements OnInit, OnDestroy {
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

    subscription: Subscription;
    user:Object = {
         merchant_access_token: '',
         merchant_email: undefined,
         merchant_expired_date: '',
         merchant_first_name: '',
         merchant_full_name: '',
         merchant_last_name: '',
         merchant_provider: ''
     };
    list_sizes: any[];
    id_master: any;
    list_colors: any[];

    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService,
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
            this.route.params.subscribe(param => {
                if(param['idm'] == undefined) {
                    this.router.navigate(['/'])
                } else {
                    this.id_master = param['idm'];
                }
            })
            this.toasterService = toasterService;
        }

    public ngOnInit() {

        this.au.checkCredential();
        this.warranty_type = 0;

        //Validate Stock
        $('#total_stock').keypress(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
               return false;
            }
        });        

        //get api with token
        this.http.setToken(this.token);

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
            color_id: new FormControl('', [Validators.required]),
            size_id: new FormControl('', [Validators.required]),
            total_stock: new FormControl('', [Validators.required]),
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

        this.list_colors = [];
        this.http.get(apiDescriptor.url+'users/cms/color').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                this.list_colors = d.data;
                // this.assignSizes();
                // console.log('list_sizes',this.list_sizes);
            }
        });

    }

    public popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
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

    private add_product(a,submit_type){
        var param = {
            product_id: this.id_master,
            color_id: parseInt(this.addProductForm.controls['color_id'].value),
            size_id: parseInt(this.addProductForm.controls['size_id'].value),
            total_stock: this.addProductForm.controls['total_stock'].value,
        }
        console.log('param',param);
        this.http.setToken(this.token);

        this.http.post(apiDescriptor.url+'merchants/products/detail/save',param).subscribe(result => {
                if (submit_type == 'default'){
                    $('#save-variance').prop('disabled', true);
                    this.router.navigateByUrl('manage-product-variance/'+this.id_master);
                }else if (submit_type == 'new'){
                    this.addProductForm.reset();
                // }else if (submit_type == 'duplicate'){
                }
                this.popToast('success','Add product','New prduct has been added');
        },
        error => {
            // console.log(error);
            var d = JSON.parse(error['_body']);
            $('#save-variance').prop('disabled', false);
            this.popToast('error','Add product','An error occured. ' + d.message);
        });
    }

    ngAfterViewInit(){
        // $("#save-variance").one('click', function (event) {  
        //     event.preventDefault();
        //     //do something
        //     $(this).prop('disabled', true);
        // });
        // $("#save-new-variance").one('click', function (event) {  
        //     event.preventDefault();
        //     //do something
        //     $(this).prop('disabled', true);
        // });
    }

    ngOnDestroy() {
        // unsubscribe to ensure no memory leaks
        this.subscription.unsubscribe();
    }    

}
