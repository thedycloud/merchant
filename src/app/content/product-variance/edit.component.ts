import { Component, OnInit, OnDestroy } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ToasterContainerComponent, ToasterService } from 'angular2-toaster';

declare var require:(any);
declare var $:any;


@Component({
    selector: 'edit-product',
    template: require('./edit.view.html')
})
export class EditProductVarianceComponent implements OnInit, OnDestroy {
    private toasterService: ToasterService;
    private id: any;
    private variance: any = {};

    editProductForm: FormGroup;
    sub: any;
    token: string = '';

    list_sizes: any[];

    private subscription: Subscription;
    user:Object = {
         merchant_access_token: '',
         merchant_email: undefined,
         merchant_expired_date: '',
         merchant_first_name: '',
         merchant_full_name: '',
         merchant_last_name: '',
         merchant_provider: ''
     };
    list_colors: any[];
    id_master: string[];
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

                this.editProductForm = new FormGroup({
                    color_id: new FormControl('', [Validators.required]),
                    size_id: new FormControl('', [Validators.required]),
                    total_stock: new FormControl('', [Validators.required]),
                });

            });
            this.toasterService = toasterService;

        }

    public ngOnInit() {
        

        this.au.checkCredential();


        //Validate Stock
        $('#total_stock').keypress(function(e){ 
            if (this.value.length == 0 && e.which == 48 || e.which == 45 || e.which == 46){
               return false;
            }
        });

        this.sub = this.route.params.subscribe(params => {
            this.id = params['id'];
            this.id_master = params['idm'];
            // console.log('edit_id',this.id);
        });
        // console.log(this.categories1);

        this.http.get(apiDescriptor.url+'merchants/products/detail/lists/'+ this.id_master).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                for (let i = 0; i < d.data.length; i++) {
                    if (d.data[i].id == this.id) {
                        this.variance = d.data[i];
                        // console.log(this.variance)
                    }
                    
                }
            }
        });

        //get api without token
        this.http.setToken('');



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
                this.patchForm();
            }
        });
        
    }

    patchForm(){
        this.editProductForm.controls['color_id'].setValue(parseInt(this.variance['color_id']));
        this.editProductForm.controls['size_id'].setValue(parseInt(this.variance['size_id']));
        this.editProductForm.controls['total_stock'].setValue(parseInt(this.variance['total_stock']));
    }

    popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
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

    edit_product(a){
        this.http.setToken(this.token);

        var param = {
            id: this.id,
            product_id: this.id_master,
            color_id: parseInt(this.editProductForm.controls['color_id'].value),
            size_id: parseInt(this.editProductForm.controls['size_id'].value),
            total_stock: this.editProductForm.controls['total_stock'].value,
        }
        this.http.setToken(this.token);
        console.log('param',param);
        this.http.patch(apiDescriptor.url+'merchants/products/detail/update',param).subscribe(result => {
            $('#update-variance').prop('disabled', true);
            this.router.navigateByUrl('manage-product-variance/'+this.id_master);
            this.popToast('success','Success',' Success Edit product Variance');
        },
        error => {
            var d = JSON.parse(error['_body']);
            $('#update-variance').prop('disabled', false);
            this.popToast('error','Edit product','An error occured. ' + d.message);
        });
    }

    ngAfterViewInit(){
        // $("#update-variance").one('click', function (event) {  
        //     event.preventDefault();
        //     //do something
        //     $(this).prop('disabled', true);
        // });
        $('#discount_valid_from').datepicker({
          locale: {
            format: 'YYYY-MM-DD'
          }
        });

        $('#discount_valid_to').datepicker({
          locale: {
            format: 'YYYY-MM-DD'
          }
        });

    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

}
