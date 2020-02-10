import {
    Component,
    OnInit,
} from '@angular/core';
/*
* We're loading this component asynchronously
* We are using some magic with es6-promise-loader that will wrap the module with a Promise
* see https://github.com/gdi2290/es6-promise-loader for more info
*/
import { Router,ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { HttpClient } from '../../../../../services/http-client';
import {ToasterService} from 'angular2-toaster';

declare var require:(any);
declare  var $:any;

@Component({
    selector: 'my-account-update',
    template: require('./accountUpdate.view.html'),
    providers: [ToasterService]
})
export class AccountUpdateComponent implements OnInit {
    registerForm: FormGroup;
    private toasterService: ToasterService;
    constructor(private http: HttpClient,private router: Router,toasterService: ToasterService) {
        this.toasterService = toasterService;
    }

    public ngOnInit() {
        window.scrollTo(0, 0);
        this.http.get(apiDescriptor.url+'users/profile/myaccount').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.registerForm.controls['full_name'].setValue(d.data['full_name']);
                this.registerForm.controls['birth_date'].setValue(d.data['birth_day']);
                this.registerForm.controls['phone'].setValue(d.data['phone']);
                this.registerForm.controls['gender'].setValue(d.data['gender']);
                this.registerForm.controls['email'].setValue(d.data['email']);
                this.registerForm.controls['newsletter'].setValue(d.data['news_letter']);
            }
        });
        this.registerForm = new FormGroup({
            full_name: new FormControl('', [Validators.required, Validators.minLength(2)]),
            email: new FormControl('', [Validators.required]),
            birth_date: new FormControl('', [Validators.required]),
            newsletter: new FormControl(true),
            phone: new FormControl('', [Validators.required]),
            gender: new FormControl('', [])
        });
    }
    submitRegisters(a){
        let param = a._value;
        param['birth_date'] = $('#datepicker-my').val();

        var me = this;
        this.http.patch(apiDescriptor.url+'users/profile/update',param).subscribe(result2 => {
            var d = JSON.parse(result2['_body']);
            if (result2.status == 200){
                //this.popToast('success',' Registration','User Registered');
                this.router.navigate(['/profile/my-account']);

            }
            else {
                //this.popToast('error',' Registration',d.message);
            }
        }, error2 => {
            var d = JSON.parse(error2['_body']);
            this.toasterService.pop('error', 'Update Profile', d.message);
            //this.popToast('error',' Registration',d.message);
        });
    }
    ngAfterViewInit(){
        $("#datepicker-my").datepicker({
            format: 'yyyy-mm-dd'
        });
        $('#btn-datepicker').click(function() {
            $("#datepicker-my").focus();
        });
        //this.popToast('success', 'Args Title', 'Args Body');
    }


}
