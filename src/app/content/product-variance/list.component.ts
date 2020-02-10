import { Component, OnInit, OnDestroy, ViewContainerRef} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router,ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToasterContainerComponent, ToasterService} from 'angular2-toaster';
import { Angular2Csv } from 'angular2-csv/Angular2-csv';
import { Overlay } from 'angular2-modal';
import { Modal } from 'angular2-modal/plugins/bootstrap';

declare var require:(any);
declare var $:any;

@Component({
    selector: 'manage-product',
    template: require('./list.view.html'),
    styles: [`
        li {cursor:pointer}
        li.current a {
          background: #188FFC;
    color: #ddd;
        }
      `]
})
export class ManageProductVarianceComponent implements OnInit, OnDestroy {
    private oriPage_all: any[]; 
    private oriPage_instock: any[];
    private oriPage_outstock: any[];
    private oriPage_inactive: any[];
    private oriPage_approval_pending: any[];
    private oriPage_rejected: any[];

    private currentPage_all: number = 0;
    private currentPage_instock: number = 0;
    private currentPage_outstock: number = 0;
    private currentPage_inactive: number = 0;
    private currentPage_approval_pending: number = 0;
    private currentPage_rejected: number = 0;

    private offset_all: number = 0;
    private offset_instock: number = 0;
    private offset_outstock: number = 0;
    private offset_inactive: number = 0;
    private offset_approval_pending: number = 0;
    private offset_rejected: number = 0;

    private limit_all: number = 1000;
    private limit_instock: number = 1000;
    private limit_outstock: number = 1000;
    private limit_inactive: number = 1000;
    private limit_approval_pending: number = 1000;
    private limit_rejected: number = 1000;

    private total_all: number=30;
    private total_instock: number;
    private total_outstock: number;
    private total_inactive: number;
    private total_approval_pending: number;
    private total_rejected: number;

    private dotPage_all: boolean = false;
    private dotPage_instock: boolean = false;
    private dotPage_outstock: boolean = false;
    private dotPage_inactive: boolean = false;
    private dotPage_approval_pending: boolean = false;
    private dotPage_rejected: boolean = false;

    public config_all: Object = {id: 'all', itemsPerPage: 5, currentPage: 1};
    public config_instock: Object = {id: 'instock', itemsPerPage: 5, currentPage: 1};
    public config_outstock: Object = {id: 'outstock', itemsPerPage: 5, currentPage: 1};
    public config_inactive: Object = {id: 'inactive', itemsPerPage: 5, currentPage: 1};
    public config_approval_pending: Object = {id: 'approval_pending', itemsPerPage: 5, currentPage: 1};
    public config_rejected: Object = {id: 'rejected', itemsPerPage: 5, currentPage: 1};

    private toasterService: ToasterService;
    private content: any[];
    searchForm: FormGroup;

    list: any[];

    list_all: any[];
    list_instock: any[];
    list_outstock: any[];
    list_inactive: any[];
    list_approval_pending: any[];
    list_rejected: any[];

    sub: any;
    subscription: Subscription;
    token: string = '';
     user:Object = {
         merchant_access_token: '',
         merchant_email: undefined,
         merchant_expired_date: '',
         merchant_first_name: '',
         merchant_full_name: '',
         merchant_last_name: '',
         merchant_provider: ''
     };
    listType:string = 'all';
    searchText:string = '';
     importFile;
     importFile2:string;
    id_master: any;

    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService,
        toasterService: ToasterService,
        overlay: Overlay,
        vcRef: ViewContainerRef,
        public modal: Modal) {
            this.subscription = this.au.auth().subscribe(message => {
                // console.log('newAuth HeaderMain2',message);
                if (message){
                    if (!message.error){
                        this.user=message;
                        //this.drp=true;
                        this.token = message.merchant_access_token;
                        // console.log('user',this.user)
                        // console.log('user',this.user)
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
            this.route.params.subscribe(param => {
                if(param['idm'] == undefined) {
                    this.router.navigate(['/'])
                } else {
                    this.id_master = param['idm'];
                }
            })
            this.toasterService = toasterService;
            overlay.defaultViewContainer = vcRef;
        }

    public ngOnInit() {
        $("#importLink").on('click', function(e){
            // console.log('click')
            e.preventDefault();
            $("#importFile:hidden").trigger('click');
        });

        this.au.checkCredential();

        this.searchForm = new FormGroup({
          query: new FormControl('')
        });

        let search: string = this.searchText;

        this.get_list_data(this.limit_all, this.offset_all, search);
        this.paginationHandler_all();

    }

    private setPage(p,type){
        if (type == 'all') {
            this.config_all['itemsPerPage'] = p.target.value;
        } else if (type == 'instock') {
            this.config_instock['itemsPerPage'] = p.target.value;
        }
    }

    popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }

    resetAllList(){
        this.list_all = [];
    }

    searchList(a){
        // console.log(a);
        this.resetAllList();
        let search: string = this.searchText = a._value.query;

        this.get_list_data(this.limit_all, this.offset_all, search);

    }

    refreshList(){
        this.resetAllList();
        let search: string = this.searchText;

        this.get_list_data(this.limit_all, this.offset_all, search);
    }

    get_list_data(limit,offset,search){

        this.http.get(apiDescriptor.url+'merchants/products/detail/lists/'+this.id_master).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                console.log('products variance',d.data);
                this.list = d.data;
                this.total_all = d.meta.total;
            }
        });
    }
    private readFile(event) {

        if (event.target.files && event.target.files[0]) {
             var reader = new FileReader();

             reader.onload = (event:any) => {
                 // console.log('onload',event.target)
                 this['importFile'] = event.target.result;
                 var s = event.target.result.toString().split(/\r?\n/);
                 var t = []
                 for (var i=0;i<s.length;i++){
                     // console.log('rf',i,s[i],s[i].length)
                     if (s[i].length>0){
                         var attr = {}
                         try {
                             for (var j=0;j<s[i].split(',')[19].split(';').length;j++){
                                 attr[s[i].split(',')[19].split(';')[j].split('=')[0]] = s[i].split(',')[19].split(';')[j].split('=')[1]
                             }
                             t.push({
                                 name: s[i].split(',')[0],
                                 meta_title: s[i].split(',')[1],
                                 meta_keyword: s[i].split(',')[2],
                                 meta_description: s[i].split(',')[3],
                                 category_id: s[i].split(',')[4],
                                 sub_category_id: s[i].split(',')[5],
                                 sub_sub_category_id: s[i].split(',')[6],
                                 brand_id: s[i].split(',')[7],
                                 weight: s[i].split(',')[8],
                                 dimension: s[i].split(',')[9],
                                 currency: s[i].split(',')[10],
                                 price: s[i].split(',')[11],
                                 discount: s[i].split(',')[12],
                                 discount_type: s[i].split(',')[13],
                                 discount_valid_from: s[i].split(',')[14],
                                 discount_valid_to: s[i].split(',')[15],
                                 stock: s[i].split(',')[16],
                                 warranty: s[i].split(',')[17],
                                 warranty_period: s[i].split(',')[18],
                                 attribute: attr,
                                 short_description: [s[i].split(',')[20]],
                                 long_description: s[i].split(',')[21],
                                 whats_in_the_box: s[i].split(',')[22]
                             })
                         }
                         catch(e){
                             this.popToast('error','Import Failed','Invalid file format');
                             // console.log(e)
                             break;
                         }



                     }
                 }
                 // console.log(t)
                 for (var i=0;i<t.length;i++){
                     var postData = {data:JSON.stringify(t[i]),image_count:0}
                     //setTimeout(function(){
                         this.http.setToken(this.token);
                         this.http.postWithFile(apiDescriptor.url+'merchants/products/save',postData,[]).then(result => {
                             //this.router.navigateByUrl('manage-product');
                             // console.log(result)
                         },
                         error => {
                             // console.log(error);
                         });
                     //}, 10);

                 }

                 this.popToast('success','Import Success','Data has been inserted. Please check the result in list');

                 //console.log('readFile',this.importFile)
             }

             reader.readAsText(event.target.files[0]);
        }
    }

    updateStatus(e,id){
        // console.log(id);
        // console.log(e.target.checked);
        var param = {
            active: e.target.checked
            }
        this.http.patch(apiDescriptor.url+'merchants/products/'+id+'/update_status',param).subscribe(result => {
            if (result.status == 200){
                this.refreshList();
                // var d = JSON.parse(result['_body']);
            }
        });
    }

    deleteProduct(id){

        this.http.setToken(this.token);
            this.modal.confirm()
                .body('Are you sure want to delete this Variance?')
                .okBtn('Yes')
                .cancelBtn('Cancel')
                .okBtnClass('btn btn-success')
                .cancelBtnClass('btn btn-warning')
                .open()
                .then( (resultPromise) => {
                    resultPromise.result.then( (result) => {
                        // console.log('ok');
                        // CALL DELETE FUNCTION
                        this.http.setToken(this.token);
                        this.http.del(apiDescriptor.url+'merchants/products/detail/delete/'+ id).subscribe(result => {
                            if (result.status == 200){
                                this.refreshList();
                            }
                        });
                    },
                    () => {
                        // console.log('cancel');
                        // - SAVE TEMP
                    });
                });
    }

    setListType(type){
        this.listType = type;
    }

    paginationHandler_all(){
        this.oriPage_all = [];
        // this.total_all = 23;
        // console.log('totalll',this.total_all);
        // console.log('limittt',this.limit_all);
        for(var i=0;i<Math.ceil(this.total_all/this.limit_all);i++){
            this.oriPage_all.push({
                page:i+1,
                class: (this.oriPage_all.length==0?'active':'')
            })
        }
        if (this.oriPage_all.length>10) this.dotPage_all = true;
    }
    paginationHandler_instock(){
        this.oriPage_instock = []
        for(var i=0;i<Math.ceil(this.total_instock/this.limit_instock);i++){
            this.oriPage_instock.push({
                page:i+1,
                class: (this.oriPage_instock.length==0?'active':'')
            })
        }
        if (this.oriPage_instock.length>10) this.dotPage_instock = true;
    }

    exportList(){
        let search: string = this.searchText;

        this.http.get(apiDescriptor.url+'merchants/products/lists?type='+this.listType+'&limit=1000&offset=0&query='+search).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                // console.log(d.data);

                var data = [{
                        name: "Name",
                        sku: "SKU",
                        created_date: "Created Date",
                        price: "Price",
                        promo_price: "Promo Price",
                        fee_price: "Comission",
                        stock: "Stock",
                        is_active: "Is Active"
                      }];

                for (var i = 0; i < d.data.length; i++) {
                    var temp = {
                        name: d.data[i].name,
                        sku: d.data[i].sku,
                        created_date: d.data[i].created_date,
                        price: d.data[i].price,
                        promo_price: d.data[i].promo_price,
                        fee_price: d.data[i].fee_price,
                        stock: d.data[i].stock,
                        is_active: d.data[i].is_active
                    };
                    data.push(temp);
                }


                // data.push(d.data);
                // var data = d.data;
            }
            // var date = new Date();
            new Angular2Csv(data, 'my_product_');
        });


    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

}
