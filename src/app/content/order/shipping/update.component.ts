import { Component, OnInit, OnDestroy, ViewContainerRef, OnChanges } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../../globals';
import { HttpClient } from '../../../../services/http-client';
import { Router, ActivatedRoute, Params } from '@angular/router';
import { AuthService } from '../../../../services/auth';
import { Subscription } from 'rxjs/Subscription';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToasterContainerComponent, ToasterService } from 'angular2-toaster';
import { Angular2Csv } from 'angular2-csv/Angular2-csv';
import { Overlay } from 'angular2-modal';
import { Modal } from 'angular2-modal/plugins/bootstrap';


// New Component Import jsPDF
import jsPDF from 'jspdf';

declare var require: (any);
declare var $: any;

@Component({
    selector: 'update-shipping',
    template: require('./update.view.html'),
    styles: [`
        li {cursor:pointer}
        li.current a {
          background: #188FFC;
    color: #ddd;
        }
      `]
})
export class ShippingDetailComponent implements OnInit, OnDestroy {
    
    private oriPageAll: any[]; 
    private oriPageNew: any[];
    private oriPagePacked: any[];
    private oriPagePaid: any[];
    private oriPageDelivered: any[];

    private currentPageAll: number = 0;
    private currentPageNew: number = 0;
    private currentPagePacked: number = 0;
    private currentPagePaid: number = 0;
    private currentPageDelivered: number = 0;

    private offsetAll: number = 0;
    private offsetNew: number = 0;
    private offsetPacked: number = 0;
    private offsetPaid: number = 0;
    private offsetDelivered: number = 0;

    private limitAll: number = 5;
    private limitNew: number = 5;
    private limitPacked: number = 5;
    private limitPaid: number = 5;
    private limitDelivered: number = 5;

    private totalAll: number;
    private totalNew: number;
    private totalPacked: number;
    private totalPaid: number;
    private totalDelivered: number;

    private dotPageAll: boolean = false;
    private dotPageNew: boolean = false;
    private dotPagePacked: boolean = false;
    private dotPagePaid: boolean = false;
    private dotPageDelivered: boolean = false;

    private configAll: Object = {id: 'all', itemsPerPage: 5, currentPage: 1};
    private configNew: Object = {id: 'new', itemsPerPage: 5, currentPage: 1};
    private configPacked: Object = {id: 'packed', itemsPerPage: 5, currentPage: 1};
    private configPaid: Object = {id: 'paid', itemsPerPage: 5, currentPage: 1};
    private configDelivered: Object = {id: 'delivered', itemsPerPage: 5, currentPage: 1};

    private toasterService: ToasterService;
    private content: any[];
    searchForm: FormGroup;
    imageChangedEvent2: any = '';
    croppedImage2: any = '';
    url2:string = 'assets/img/icon-upload.png';
    photoStatus: any = '';
    photo: any = "";
    cbStatus: boolean = false;
    shippingDataForm: FormGroup;
    tab: any;
    tab_all: any;
    tab_new: any;
    tab_paid: any;
    tab_packed: any;
    tab_delivered: any;
    list: any[];
    list_all: any[];
    list_detail: any[];
    list_new: any[];
    list_paid: any[];
    list_packed: any[];
    list_delivered: any[];
    num_all: any = 0;
    num_new: any = 0;
    num_paid: any = 0;
    num_packed: any = 0;
    num_delivered: any = 0;
    private quotation: any = {};
    private shipping: any = {};
    statusAddQuotation: boolean = false;
    sub: any;
    id: any;
    idmember: any;
    inquiryNumber: any;
    member_name: any;
    shippingFee: any;
    quotationSubtotal: any;
    total: any;
    shippingMethod: any;
    shippingAddress:any;
    subscription: Subscription;
    token: string = '';
    user: Object = {
        merchant_access_token: '',
        merchant_email: undefined,
        merchant_expired_date: '',
        merchant_first_name: '',
        merchant_full_name: '',
        merchant_last_name: '',
        merchant_provider: ''
    };
    listType: string = 'all';
    searchText: string = '';
    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private router: Router,
        private au: AuthService,
        private activatedRoute: ActivatedRoute,
        toasterService: ToasterService,
        overlay: Overlay, 
        vcRef: ViewContainerRef, 
        public modal: Modal
        ) {
            this.subscription = this.au.auth().subscribe(message => {
                if (message) {
                    if (!message.error) {
                        this.user = message;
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
                    };
                    this.router.navigateByUrl('login');
                }

            });
            this.toasterService = toasterService;
            overlay.defaultViewContainer = vcRef;
        }

    public ngOnInit() {
        this.au.checkCredential();

        this.sub = this.route.params.subscribe(params => {
            this.id = params['id'];
            this.idmember = params['idmember'];
            // console.log('edit_id',this.id);
        });

        this.searchForm = new FormGroup({
          query: new FormControl('')
        });

        this.shippingDataForm = new FormGroup({
            
            status: new FormControl('',[Validators.required]),
            no_resi: new FormControl('',[Validators.required]),
            photo: new FormControl(''),
            is_delivered: new FormControl(''),
        });
        
        
        // this.onChanges();
        

        this.route.queryParams.subscribe(params => {
            this.tab = params['t'];

            this.tab_all = this.tab === '' || this.tab === undefined ? 'active in' : '';
            this.tab_new = this.tab === 'new' ? 'active in' : '';
            this.tab_paid = this.tab === 'paid' ? 'active in' : '';
            this.tab_packed = this.tab === 'packed' ? 'active in' : '';
            this.tab_delivered = this.tab === 'delivered' ? 'active in' : '';
        });

        this.searchListData();
    }

    searchListData() {
        let search: string = this.searchText;
        
        this.get_list_data('all', this.limitAll, this.offsetAll, search);
    }

    popToast(type: string, title: string, content: string) {
        this.toasterService.pop(type, title, content);
    }

    resetAllList() {
        this.list_all = [];
        this.list_detail = [];
        this.list_new = [];
        this.list_paid = [];
        this.list_packed = [];
        this.list_delivered = [];
    }

    searchList(a) {
        this.resetAllList();
        this.searchText = a._value.query;
        this.searchListData();
    }

    refreshList() {
        this.resetAllList();
        this.searchListData();
    }

    get_list_data(type, limit, offset, search) {
        this.http.get(apiDescriptor.url + 'supplier/transactions/detail_shipping/' +this.id).subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body']);
                console.log("data detail", d.data);
                this.list_detail = d.data;
                console.log("listdetailall", this.list_detail);


                    // this.inquiryNumber = d.data[0].inquiryNumber;
                    // this.member_name = d.data[0].member.full_name;
                    // this.quotation.shippingFee = d.data[0].shippingFee;
                    // this.quotation.quotationSubtotal = d.data[0].quotationSubtotal;
                    // this.quotation.shippingMethod = d.data[0].shippingMethod;
                    // this.quotation.shippingAddress = d.data[0].shippingAddress;
                    // this.quotation.totalQuotation = d.data[0].total;
                    

                console.log("data shipping", this.quotation.shippingMethod)
                this.num_all = d.meta.total;
                this.totalAll = d.meta.total;
            }
        });
    }


    setListType(type) {
        this.listType = type;
    }

    changePage(e, type){
        this.http.get(apiDescriptor.url + 'supplier/transactions/lists?type=' + type + '&limit=' + this.configAll['itemsPerPage'] + '&offset=' + (e-1)).subscribe(result => {
            if (result.status === 200) {
                var d = JSON.parse(result['_body']);
                console.log(d.data);
                if (type === 'all') {
                    this.list_all = d.data;
                    this.num_all = d.meta.total;
                    this.totalAll = d.meta.total;
                    this.configAll['totalItems'] = this.totalAll;
                    this.configAll['currentPage'] = e;
                }
                else if (type === 'new') { 
                    this.list_new = d.data;
                    this.num_new = d.meta.total;
                    this.totalNew = d.meta.total;
                    this.configNew['totalItems'] = this.totalNew;
                    this.configNew['currentPage'] = e;
                }
                else if (type === 'paid') { 
                    this.list_paid = d.data; 
                    this.num_paid = d.meta.total;
                    this.totalPaid = d.meta.total;
                    this.configPaid['totalItems'] = this.totalPaid;
                    this.configPaid['currentPage'] = e;
                }
                else if (type === 'packed') { 
                    this.list_packed = d.data; 
                    this.num_packed = d.meta.total;
                    this.totalPacked = d.meta.total;
                    this.configPacked['totalItems'] = this.totalPacked;
                    this.configPacked['currentPage'] = e;
                }
                else if (type === 'delivered') { 
                    this.list_delivered = d.data; 
                    this.num_delivered = d.meta.total;  
                    this.totalPacked = d.meta.total;
                    this.configDelivered['totalItems'] = this.totalDelivered;
                    this.configDelivered['currentPage'] = e;
                }
            }
        });
    }

    updateStatus(sts, id) {
        // console.log(id);
        // console.log(e.target.checked);
        if (sts === 2) {
                this.modal.prompt()
                    .title('Enter Shipping Number')
                    .size('lg')
                    .showClose(true)
                    // .showInput(true)
                    // .message('This is a native prompt!')
                    // .placeholder('test')
                    .body('<div class="row">' +
                            '<div class="col-md-3">Shipping Number/Tracking ID</div>' +
                            '<div class="col-md-9"></div>' +
                        '</div>'
                    )
                .open()
                .catch((err: any) => console.log('ERROR: ' + err))
                .then((dialog: any) => { return dialog.result; })
                .then((result: any) => { this.addNoResi(result, id); })
                .catch((err: any) => { console.log('ERROR2: ' + err); });


                // .catch(err => alert("ERROR")) // catch error not related to the result (modal open...)
                // .then((dialog : any) => dialog.result) // dialog has more properties,lets just return the promise for a result. 
                // .then(result => {this.addNoResi(result,id)} ) // if were here ok was clicked.
                // .catch(err => alert("CANCELED"));
        }else{
            var param = {
                status: sts
                };
            this.http.patch(apiDescriptor.url + 'supplier/transactions/update/' + id, param).subscribe(result => {
                if (result.status === 200) {
                    this.refreshList();
                    // var d = JSON.parse(result['_body']);
                }
            });
        }

    }

    addNoResi(no, id) {
            var param = {
                status: 2,
                tracking_number: no
                };
            this.http.patch(apiDescriptor.url + 'supplier/transactions/update/' + id, param).subscribe(result => {
                if (result.status === 200) {
                    this.refreshList();
                    // var d = JSON.parse(result['_body']);
                }
            });
    }
    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          this.subscription.unsubscribe();
    }

    changeListener($event) : void {
        this.readThis($event.target);
      }
      
      readThis(inputValue: any): void {
        var file:File = inputValue.files[0];
        var myReader:FileReader = new FileReader();
      
        myReader.onloadend = (e) => {
          this.photoStatus = myReader.result;
          console.log("inifoto",this.photoStatus);
        }
        myReader.readAsDataURL(file);
      }
    
    private updateShipping(a){
        console.log(a);
        
  if (this.shippingDataForm.valid) {
    console.log("VALID");

    if(this.photoStatus != ""){
        this.photo = this.photoStatus.replace(/^data:image\/(png|jpg|jpeg);base64,/, '');
    }   
    console.log("foto",this.photoStatus)

        var param = {
            invoice_number: this.id,
            status: a._value.status,
            member_id: this.idmember,
            no_resi: a._value.no_resi,
            is_delivered: a._value.is_delivered,
            photo: this.photo
        }
        console.log('param',param);

        this.http.setToken(this.token);
         this.http.post(apiDescriptor.url+'supplier/update_shipping',param).subscribe(result => {
            
            $('#save-quotation').prop('disabled', true);
            this.router.navigateByUrl('order-list');
            this.popToast('success','Update Shipping','Data has been updated');
        },
        error => 
        {
            console.log(error);
            var d = JSON.parse(error['_body']);
            this.popToast('error','Update Shipping','An error occured. ' + d.message);
        });
           
    }
    else {
        console.log("notvalid");
    }
    }

    

}
