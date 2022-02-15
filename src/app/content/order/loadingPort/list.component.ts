import { Component, OnInit, OnDestroy, ViewContainerRef} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../globals';
import { HttpClient } from '../../../../services/http-client';
import { Router,ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToasterContainerComponent, ToasterService} from 'angular2-toaster';
import { Angular2Csv } from 'angular2-csv/Angular2-csv';
import { Overlay } from 'angular2-modal';
import { Modal } from 'angular2-modal/plugins/bootstrap';
import * as fileSaver from 'file-saver';
import {CookieService} from 'angular2-cookie/core';

declare var require:(any);
declare var $:any;

@Component({
    selector: 'loadingPort-list',
    template: require('./list.view.html'),
    styles: [`
        li {cursor:pointer}
        li.current a {
          background: #188FFC;
    color: #ddd;
        }
      `]
})
export class LoadingPortListComponent implements OnInit, OnDestroy {
    private supplierId: any;
    private oriPage_all: any[]; 

    private currentPage_all: number = 0;

    private limit_all: number = 5;

    private total_all: number = 0;

    private dotPage_all: boolean = false;

    public config_all: Object = {id: 'all', itemsPerPage: 5, currentPage: 1};
    
    public configPage: Object = {id: 'rejected', itemsPerPage: 5, currentPage: 1};

    private toasterService: ToasterService;
    private content: any[];
    searchForm: FormGroup;

    list: any[];

    list_all: any[];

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
        this.supplierId = this.cookieServices.get('merchant_id');

        this.searchForm = new FormGroup({
          query: new FormControl('')
        });

        let search: string = this.searchText;

        this.get_list_data();

        this.paginationHandler_all();

    }

    private setPage(p){
        this.http.get(apiDescriptor.url+'supplier/loading_port/'+'?limit=' + p.target.value + '&offset=' + (this.configPage['currentPage']-1)).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                console.log("data",d);
                    this.list_all = d.data; 
                    this.total_all = d.meta.total;
                    this.config_all['itemsPerPage'] = p.target.value;
                    this.config_all['totalItems'] = this.total_all; 
            }
        });
    }

    changePage(e){
        this.http.get(apiDescriptor.url + 'supplier/loading_port/'+'?limit=' + this.configPage['itemsPerPage'] + '&offset=' + (e-1)).subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body'])
                // console.log('products_'+type,d.meta.total);
                    this.list_all = d.data; 
                    this.total_all = d.meta.total;
                    this.config_all['totalItems'] = this.total_all;
                    this.config_all['currentPage'] = e; 
            }
        });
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

        this.get_list_data();

    }

    refreshList(){
        this.resetAllList();
        let search: string = this.searchText;
        this.get_list_data();
    }

    get_list_data(){

        this.http.get(apiDescriptor.url+'supplier/loading_port').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.list_all = d.data; 
                this.total_all = d.meta.total;
                this.config_all['totalItems'] = this.total_all;
            }
        });
    }




    addPort(){
        this.modal.prompt()
                    .title('Add Loading Port')
                    .size('sm')
                    .showClose(true)
                    // .showInput(true)
                    // .message('This is a native prompt!')
                    // .placeholder('test')
                    .body('<div class="row">' +
                            '<div class="col-md-12">Loading Port Name</div>'+
                        '</div>'
                    )
                .open()
                .catch((err: any) => console.log('ERROR: ' + err))
                .then((dialog: any) => { return dialog.result; })
                .then((result: any) => { this.addLoadingPort(result); })
                .catch((err: any) => { console.log('ERROR2: ' + err); });

    }
    addLoadingPort(name) {
        var param = {
            name : name
            };
            
        this.http.setToken(this.token);
        this.http.post(apiDescriptor.url + 'supplier/create_loading_port', param).subscribe(result => {
            if (result.status === 200) {
                this.refreshList();
                // var d = JSON.parse(result['_body']);
            }
            else{
                console.log("error");
            }
        });
    }

    editPort(id,name){
        this.modal.prompt()
                    .title('Update Loading Port')
                    .size('sm')
                    .defaultValue(name)
                    .showClose(true)
                    // .showInput(true)
                    // .message('This is a native prompt!')
                    // .placeholder('test')
                    .body('<div class="row">' +
                            '<div class="col-md-12">Loading Port Name</div>'+
                        '</div>'
                    )
                .open()
                .catch((err: any) => console.log('ERROR: ' + err))
                .then((dialog: any) => { return dialog.result; })
                .then((result: any) => { this.editLoadingPort(id, result); })
                .catch((err: any) => { console.log('ERROR2: ' + err); });

    }
    editLoadingPort(id, name) {
        var param = {
            id: id,
            name: name
            };
            
        this.http.setToken(this.token);
        this.http.post(apiDescriptor.url + 'supplier/update_loading_port', param).subscribe(result => {
            if (result.status === 200) {
                this.refreshList();
                // var d = JSON.parse(result['_body']);
            }
            else{
                console.log("error");
            }
        });
    }





    deleteLoadingPort(id){
        var param = {
            id: id
            }

        this.http.setToken(this.token);
                this.modal.confirm()
                    .title('Delete Loading Port')
                    .body('<br><br>Are you sure want to delete this loading port?')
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
                            this.http.deletee(apiDescriptor.url+'supplier/loading_port/'+id, param).subscribe(result => {
                                if (result.status == 200){
                                    this.popToast("success", "Delete Loading Port", "Loading Port Successfully Deleted")
                                    this.refreshList();
                                } else {
                                    var d = JSON.parse(result['_body']);
                                    this.popToast("error", "Delete Loading Port", d.message)
                                }
                            }, error => {
                                var d = JSON.parse(error['_body']);
                                this.popToast("error", "Delete Loading Port", d.message)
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



    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

}