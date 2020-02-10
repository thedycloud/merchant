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
  selector: 'my-account-password',
  template: require('./accountPassword.view.html'),
  providers: [ToasterService]
})
export class AccountPasswordComponent implements OnInit {
    private changePasswordForm: FormGroup;
    private toasterService: ToasterService;

    constructor(private http: HttpClient,private router: Router,toasterService: ToasterService) {
        this.toasterService = toasterService;
    }

    public ngOnInit() {
        window.scrollTo(0, 0);
        this.changePasswordForm = new FormGroup({
            old_password: new FormControl('', [Validators.required]),
            new_password: new FormControl('', [Validators.required]),
            confirm_password: new FormControl('', [Validators.required])
        });
    }
    submitRegisterPassword(a){
        let param = a._value;

        var me = this;
        this.http.patch(apiDescriptor.url+'users/session/change_password',param).subscribe(result2 => {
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
            this.toasterService.pop('error', 'Change Password', d.message);
            //this.popToast('error',' Registration',d.message);
        });
    }

}
