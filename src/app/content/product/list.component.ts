import { Component, OnInit, OnDestroy, ViewContainerRef} from '@angular/core';
import { /** defaultLang, */ apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router,ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, /** Validators */ } from '@angular/forms';
import { /** ToasterContainerComponent, */ ToasterService} from 'angular2-toaster';
import { Angular2Csv } from 'angular2-csv/Angular2-csv';
import { Overlay } from 'angular2-modal';
import { Modal } from 'angular2-modal/plugins/bootstrap';
import * as fileSaver from 'file-saver';

import {CookieService} from 'angular2-cookie/core';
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
export class ManageProductComponent implements OnInit, OnDestroy {
    private oriPage_all: any[]; 
    private oriPage_instock: any[];
    private oriPage_outstock: any[];
    private oriPage_inactive: any[];
    private oriPage_approval_pending: any[];
    private oriPage_rejected: any[];
    private oriPage_distribute_product: any[];

    private currentPage_all: number = 0;
    private currentPage_instock: number = 0;
    private currentPage_outstock: number = 0;
    private currentPage_inactive: number = 0;
    private currentPage_approval_pending: number = 0;
    private currentPage_rejected: number = 0;
    private currentPage_distribute_product: number = 0;

    private offset_all: number = 0;
    private offset_instock: number = 0;
    private offset_outstock: number = 0;
    private offset_inactive: number = 0;
    private offset_approval_pending: number = 0;
    private offset_rejected: number = 0;
    private offset_distribute_product: number = 0;

    private limit_all: number = 5;
    private limit_instock: number = 5;
    private limit_outstock: number = 5;
    private limit_inactive: number = 5;
    private limit_approval_pending: number = 5;
    private limit_rejected: number = 5;
    private limit_distribute_product: number = 5;

    private total_all: number;
    private total_instock: number;
    private total_outstock: number;
    private total_inactive: number;
    private total_approval_pending: number;
    private total_rejected: number;
    private total_distribute_product: number;

    private dotPage_all: boolean = false;
    private dotPage_instock: boolean = false;
    private dotPage_outstock: boolean = false;
    private dotPage_inactive: boolean = false;
    private dotPage_approval_pending: boolean = false;
    private dotPage_rejected: boolean = false;
    private dotPage_distribute_product: boolean = false;

    public config_all: Object = {id: 'all', itemsPerPage: 5, currentPage: 1};
    public config_instock: Object = {id: 'instock', itemsPerPage: 5, currentPage: 1};
    public config_outstock: Object = {id: 'outstock', itemsPerPage: 5, currentPage: 1};
    public config_inactive: Object = {id: 'inactive', itemsPerPage: 5, currentPage: 1};
    public config_approval_pending: Object = {id: 'approval_pending', itemsPerPage: 5, currentPage: 1};
    public config_rejected: Object = {id: 'rejected', itemsPerPage: 5, currentPage: 1};
    public config_distribute_product: Object = {id: 'distribute_product', itemsPerPage: 5, currentPage: 1};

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
    list_distribute_product: any[];

    loader: boolean = false;
    loaderInstock: boolean = false;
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
     countryStatus: any;
    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService,
        private cookieServices: CookieService,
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
            this.toasterService = toasterService;
            overlay.defaultViewContainer = vcRef;
        }

    public ngOnInit() {

        this.au.checkCredential();

        this.searchForm = new FormGroup({
          query: new FormControl('')
        });

        let search: string = this.searchText;

        this.get_list_data('all', this.limit_all, this.offset_all, search);
        this.get_list_data('in_stock', this.limit_instock, this.offset_instock, search);
        this.get_list_data('out_stock', this.limit_outstock, this.offset_outstock, search);
        this.get_list_data('inactive', this.limit_inactive, this.offset_inactive, search);
        this.get_list_data('approval_pending', this.limit_approval_pending, this.offset_approval_pending, search);
        this.get_list_data('rejected',this.limit_rejected, this.offset_rejected, search);

        this.paginationHandler_all();

        this.get_list_distribute_product(this.limit_distribute_product, this.offset_distribute_product, search);

        
        var country = this.cookieServices.get('merchant_country_id');
        if(country == '100'){
            this.countryStatus = "local";
        }
        else{
            this.countryStatus = "international";
        }

    }

    private setPage(p,type){
        this.http.get(apiDescriptor.url+'merchants/products/lists?type='+type+'&limit='+p.target.value+'&offset='+(this.config_all['currentPage']-1)+'&query='+this.searchText).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                // console.log('products_'+type,d.meta.total);
                if(type == 'all') {
                    this.list_all = d.data; 
                    this.total_all = d.meta.total;
                    this.config_all['itemsPerPage'] = p.target.value;
                    this.config_all['totalItems'] = this.total_all; 
                }
                else if (type == 'in_stock'){
                    this.list_instock = d.data;
                    this.total_instock = d.meta.total;
                    this.config_instock['itemsPerPage'] = p.target.value;
                    this.config_instock['totalItems'] = this.total_instock;
                } 
                else if (type == 'out_stock') {
                    this.list_outstock = d.data;
                    this.total_outstock = d.meta.total;
                    this.config_outstock['itemsPerPage'] = p.target.value;
                    this.config_outstock['totalItems'] = this.total_outstock;
                } 
                else if (type == 'inactive'){
                    this.list_inactive = d.data;
                    this.total_inactive = d.meta.total;
                    this.config_inactive['itemsPerPage'] = p.target.value;
                    this.config_inactive['totalItems'] = this.total_inactive;
                } 
                else if (type == 'approval_pending') {
                    this.list_approval_pending = d.data;
                    this.total_approval_pending = d.meta.total;
                    this.config_approval_pending['itemsPerPage'] = p.target.value;
                    this.config_approval_pending['totalItems'] = this.total_approval_pending;
                } 
                else if (type == 'rejected') {
                    this.list_rejected = d.data;
                    this.total_rejected = d.meta.total;
                    this.config_rejected['itemsPerPage'] = p.target.value;
                    this.config_rejected['totalItems'] = this.total_rejected;
                } 
            }
        });
        // if (type == 'all') {
        //     this.config_all['itemsPerPage'] = p.target.value;
        // } else if (type == 'instock') {
        //     this.config_instock['itemsPerPage'] = p.target.value;
        // }
    }

    changePage(e, type){
        this.http.get(apiDescriptor.url+'merchants/products/lists?type='+type+'&limit='+ this.config_all['itemsPerPage']+'&offset='+(e-1)+'&query='+this.searchText).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                // console.log('products_'+type,d.meta.total);
                if(type == 'all') {
                    this.list_all = d.data; 
                    this.total_all = d.meta.total;
                    this.config_all['totalItems'] = this.total_all;
                    this.config_all['currentPage'] = e; 
                }
                else if (type == 'in_stock'){
                    this.list_instock = d.data;
                    this.total_instock = d.meta.total;
                    this.config_instock['totalItems'] = this.total_instock;
                    this.config_instock['currentPage'] = e; 
                } 
                else if (type == 'out_stock') {
                    this.list_outstock = d.data;
                    this.total_outstock = d.meta.total;
                    this.config_outstock['totalItems'] = this.total_outstock;
                    this.config_outstock['currentPage'] = e;
                } 
                else if (type == 'inactive'){
                    this.list_inactive = d.data;
                    this.total_inactive = d.meta.total;
                    this.config_inactive['currentPage'] = e;
                    this.config_inactive['totalItems'] = this.total_inactive;
                } 
                else if (type == 'approval_pending') {
                    this.list_approval_pending = d.data;
                    this.total_approval_pending = d.meta.total;
                    this.config_approval_pending['currentPage'] = e;
                    this.config_approval_pending['totalItems'] = this.total_approval_pending;
                } 
                else if (type == 'rejected') {
                    this.list_rejected = d.data;
                    this.total_rejected = d.meta.total;
                    this.config_rejected['currentPage'] = e;
                    this.config_rejected['totalItems'] = this.total_rejected;
                } 
            }
        });
    }

    popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }

    resetAllList(){
        this.list_all = [];
        this.list_instock = [];
        this.list_outstock = [];
        this.list_inactive = [];
        this.list_approval_pending = [];
        this.list_rejected = [];
    }

    searchList(a){
        // console.log(a);
        this.resetAllList();
        let search: string = this.searchText = a._value.query;

        this.get_list_data('all', this.config_all['itemsPerPage'], this.offset_all, search);
        this.get_list_data('in_stock', this.limit_instock, this.offset_instock, search);
        this.get_list_data('out_stock', this.limit_outstock, this.offset_outstock, search);
        this.get_list_data('inactive', this.limit_inactive, this.offset_inactive, search);
        this.get_list_data('approval_pending', this.limit_approval_pending, this.offset_approval_pending, search);
        this.get_list_data('rejected',this.limit_rejected, this.offset_rejected, search);

        this.get_list_distribute_product(this.limit_distribute_product, this.offset_distribute_product, search);

    }

    refreshList(){
        this.resetAllList();
        let search: string = this.searchText;

        this.get_list_data('all', this.limit_all, this.offset_all, search);
        this.get_list_data('in_stock', this.limit_instock, this.offset_instock, search);
        this.get_list_data('out_stock', this.limit_outstock, this.offset_outstock, search);
        this.get_list_data('inactive', this.limit_inactive, this.offset_inactive, search);
        this.get_list_data('approval_pending', this.limit_approval_pending, this.offset_approval_pending, search);
        this.get_list_data('rejected',this.limit_rejected, this.offset_rejected, search);
    }

    get_list_data(type,limit,offset,search){
        this.loader = true; 
        this.loaderInstock = true;

        this.http.get(apiDescriptor.url+'merchants/products/lists?type='+type+'&limit='+limit+'&offset='+offset+'&query='+search).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                // console.log('products_'+type,d.meta.total);
                if(type == 'all') {
                    this.list_all = d.data; 
                    this.total_all = d.meta.total;
                    this.config_all['totalItems'] = this.total_all; 
                    this.loader = false;
                    // console.log("total all",this.total_all)
                }
                else if (type == 'in_stock') {
                    
                    this.list_instock = d.data;
                    this.total_instock = d.meta.total;
                    // console.log("total_instock", this.total_instock);
                    this.config_instock['totalItems'] = this.total_instock; 
                    this.loaderInstock = false;
                }
                else if (type == 'out_stock') {
                    
                    this.list_outstock = d.data;
                    this.total_outstock = d.meta.total;
                    this.config_outstock['totalItems'] = this.total_outstock; 
                } 
                else if (type == 'inactive') {
                    
                    this.list_inactive = d.data;
                    this.total_inactive = d.meta.total;
                    this.config_inactive['totalItems'] = this.total_inactive; 
                } 
                else if (type == 'approval_pending') {
                    
                    this.list_approval_pending = d.data;
                    this.total_approval_pending = d.meta.total;
                    this.config_approval_pending['totalItems'] = this.total_approval_pending; 
                }
                else if (type == 'rejected') {
                    
                    this.list_rejected = d.data;
                    this.total_rejected = d.meta.total;
                    this.config_rejected['totalItems'] = this.total_rejected; 
                }

                // console.log("data seller", d.data)
            }
        });
    }

    private readFile(files: FileList) {

             var reader = new FileReader();
         
                    //  setTimeout(function(){

                         this.http.setToken(this.token);
                         this.http.postWithImportFile(apiDescriptor.url+'merchants/import/products',files.item(0),files.item(0)).then(result => {                                
                             //this.router.navigateByUrl('manage-product');
                             console.log(result);
                 this.popToast('success','Import Success','Data has been inserted. Please check the result in list');

                         },
                         error => {
                            var d = JSON.parse(error['_body']);

                            var comment = d.data.message;
                            comment = comment.replaceAll(/\n/g, "<br>");
    
                            this.modal.confirm()
                            .body('Error<br>Import product <br> <p>'+comment+'</p>')
                            .okBtn('Yes')
                            .okBtnClass('btn btn-success')

                            .open();

                            // this.popToast('error','Import product','An error occured. ' + d.data.message);

                             console.log(d.data.message);
                         });
                    //  }, 10);

                 //console.log('readFile',this.importFile)
             
            //  reader.readAsText(event.target.files[0]);
        
    }



    private readFile1(event) {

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
                                 whats_in_the_box: s[i].split(',')[22],
                                 min_price: s[i].split(',')[23],
                                 max_price: s[i].split(',')[24]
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
    editStockProduct(id){
        
        this.http.setToken(this.token);
        
        this.http.get(apiDescriptor.url+'merchants/products/detail/lists/'+ id).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                var metaTotal = d.meta.total;
                console.log("metatotal", metaTotal);
                if(metaTotal > 0){
                    var dt = d.data[0];
                    var totalStock = dt.total_stock;
                    var stockId = dt.id;
                    console.log("dataStock",dt);
    
                    this.modal.prompt()
                                .title('Update Stock product')
                                .size('lg')
                                .defaultValue(totalStock)
                                .showClose(true)
                                // .showInput(true)
                                // .message('This is a native prompt!')
                                // .placeholder('test')
                                .body('<div class="row">' +
                                        '<div class="col-md-12">Srock : </div>'+
                                    '</div>'
                                )
                            .open()
                            .catch((err: any) => console.log('ERROR: ' + err))
                            .then((dialog: any) => { return dialog.result; })
                            .then((result: any) => { this.editTotalStock(stockId,id,result); })
                            .catch((err: any) => { console.log('ERROR2: ' + err); });

                }
                else {
                    this.modal.prompt()
                                .title('Edit Stock product')
                                .size('lg')
                                .defaultValue("0")
                                .showClose(true)
                                // .showInput(true)
                                // .message('This is a native prompt!')
                                // .placeholder('test')
                                .body('<div class="row">' +
                                '<div class="col-md-12">Srock : </div>'+
                                    '</div>'
                                )
                            .open()
                            .catch((err: any) => console.log('ERROR: ' + err))
                            .then((dialog: any) => { return dialog.result; })
                            .then((result: any) => { this.addTotalStock(id,result); })
                            .catch((err: any) => { console.log('ERROR2: ' + err); });
                }
            }
        });

    }
    editTotalStock(id, productId, total_stock) {
        var param = {
            id: id,
            product_id: productId,
            total_stock: total_stock
            };
            
        this.http.setToken(this.token);
        this.http.patch(apiDescriptor.url + 'merchants/products/detail/update', param).subscribe(result => {
            if (result.status === 200) {
                this.refreshList();
                this.popToast('success','Edit Stock Product', 'Edit stock success');
                // var d = JSON.parse(result['_body']);
            }
        }, error =>{
            console.log("error",error);
            var d = JSON.parse(error['_body']);
            this.popToast('error','Edit Stock',d.message);
    });
    }

    addTotalStock(productId, total_stock) {
        var param = {
            product_id: productId,
            total_stock: total_stock
            };
            
        this.http.setToken(this.token);
        this.http.post(apiDescriptor.url + 'merchants/products/detail/save', param).subscribe(
            result => {
            if (result.status === 200) {
                this.refreshList();
                this.popToast('success','Edit Stock Product', 'edit stock success');
                // var d = JSON.parse(result['_body']);
            }
        }, error =>{
            console.log("error",error);
            var d = JSON.parse(error['_body']);
            this.popToast('error','Edit Stock',d.message);
    });
    }

    deleteProduct(id){

        this.http.setToken(this.token);
        this.http.get(apiDescriptor.url+'merchants/products/'+ id).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                var dt = d.data;

                this.modal.confirm()
                    .body('Name : '+dt.name+'<br><br>Are you sure want to delete this product?')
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
                            this.http.del(apiDescriptor.url+'merchants/products/delete/'+id).subscribe(result => {
                                if (result.status == 200){
                                    this.popToast("success", "Delete Product", "Product Successfully Deleted")
                                    this.refreshList();
                                } else {
                                    var d = JSON.parse(result['_body']);
                                    this.popToast("error", "Delete Product", d.message)
                                }
                            }, error => {
                                var d = JSON.parse(error['_body']);
                                this.popToast("error", "Delete Product", d.message)
                            });
                        },
                        () => {
                            // console.log('cancel');
                          // - SAVE TEMP
                        });
                    });

            }
        });



        // this.http.setToken(this.token);
        // this.http.get(apiDescriptor.url+'merchants/products/delete/'+id).subscribe(result => {
        //     if (result.status == 200){
        //         this.refreshList();
        //     }
        // });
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

    templateList(){

        var today = new Date();
        var day = today.getDate();
        var month = today.getMonth()+1; 
        var year = today.getFullYear();

var todayFormat = day+''+month+''+year;
        this.http.getBlob(apiDescriptor.url+'merchants/product/download/template')
        .subscribe(result => {
        if (result.status === 200) {
console.log(result);
            const blob = new Blob([(<any>result)._body],
                { type: 'application/vnd.ms-excel' });
            const file = new File([blob], 'Import Product Template'+todayFormat+'.xlsx',
                { type: 'application/vnd.ms-excel' });
        
            fileSaver.saveAs(file);
        
            
        return result;
        }
    });
    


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
                        min_price: "Min Price",
                        max_price: "Max Price",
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
                        min_price: d.data[i].min_price,
                        max_price: d.data[i].max_price,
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

    get_list_distribute_product(limit,offset,search) {
        this.loader = true;

        this.http.get(apiDescriptor.url+'merchants/distribute/lists?limit='+limit+'&offset='+offset+'&query='+search).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);

                this.list_distribute_product = d.data; 
                this.total_distribute_product = d.meta.total;
                this.config_distribute_product['totalItems'] = this.total_all; 
                this.loader = false;

                console.log('All Distribute Product : ', d.data);
            }
        });

    }

    private setPageDistributeProduct(p){
        
        this.http.get(apiDescriptor.url+'merchants/distribute/lists?limit='+p.target.value+'&offset='+(this.config_distribute_product['currentPage']-1)+'&query='+this.searchText).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);

                this.list_distribute_product = d.data; 
                this.total_distribute_product = d.meta.total;
                this.config_distribute_product['totalItems'] = this.total_distribute_product;
                this.config_distribute_product['itemsPerPage'] = p.target.value;

                console.log('All Distribute Product : ', d.data);
                console.log('Event Value : ', p.target.value);
            }
        });

    };

    changePageDistributeProduct(e) {

        this.http.get(apiDescriptor.url+'merchants/distribute/lists?limit='+this.config_distribute_product['itemsPerPage']+'&offset='+(e-1)+'&query='+this.searchText).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);

                this.list_distribute_product = d.data; 
                this.total_distribute_product = d.meta.total;
                this.config_distribute_product['totalItems'] = this.total_distribute_product;
                this.config_distribute_product['currentPage'] = e;

                console.log('All Distribute Product : ', d.data);
                console.log('Event Value : ', e);
            }
        });

    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

}
