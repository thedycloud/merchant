import {
    Component,
    OnInit,
} from '@angular/core';
import { Router,ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { HttpClient } from '../../../../../services/http-client';
import {ToasterService} from 'angular2-toaster';

declare var require:(any);

@Component({
    selector: 'my-account-email',
    template: require('./accountEmail.view.html'),
    providers: [ToasterService]
})
export class AccountEmailComponent implements OnInit {
    private changeEmailForm: FormGroup;
    private toasterService: ToasterService;
    private old_data:Object = {};
    constructor(private http: HttpClient,private router: Router,toasterService: ToasterService) {
        this.toasterService = toasterService;
    }

    public ngOnInit() {
        window.scrollTo(0, 0);
        this.http.get(apiDescriptor.url+'users/profile/myaccount').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.changeEmailForm.controls['old_email'].setValue(d.data['email']);

                this.old_data['full_name'] = d.data['full_name'];
                this.old_data['birth_date'] = d.data['birth_day'];
                this.old_data['phone'] = d.data['phone'];
                this.old_data['gender'] = d.data['gender'];
                this.old_data['email'] = d.data['email'];
                this.old_data['newsletter'] = d.data['news_letter'];
            }
        });
        this.changeEmailForm = new FormGroup({
            old_email: new FormControl('', []),
            email: new FormControl('', [Validators.required])
        });
    }
    submitRegisters(a){
        let param = this.old_data;
        param['email'] = a._value['email']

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
            this.toasterService.pop('error', 'Update Email', d.message);
            //this.popToast('error',' Registration',d.message);
        });
    }

}
