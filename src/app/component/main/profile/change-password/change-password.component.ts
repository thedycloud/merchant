import {
    Component,
    OnInit,
    ViewContainerRef,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '../../../../../services/http-client';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../../../services/auth';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ToasterService } from 'angular2-toaster';
import { passwordPattern } from '../../../../helpers/regex';
import { ToastsManager } from 'ng2-toastr';

declare var require:(any);

@Component({
    selector: 'change-password',
    template: require('./change-password.view.html')
})
export class ChangePasswordComponent implements OnInit {
    private changePasswordForm: FormGroup;
    private toasterService: ToasterService;
    showPassword: boolean = false;
    showConfirmPassword: boolean = false;
    showOld: boolean = false;
    showNew: boolean = false;
    showNewCfr: boolean = false;

    constructor(private http: HttpClient,private router: Router,toasterService: ToasterService, private au: AuthService, public toastr: ToastsManager,
        public vcr: ViewContainerRef) {
        this.toasterService = toasterService;
        this.toastr.setRootViewContainerRef(vcr);
    }

    public ngOnInit() {
        
        window.scrollTo(0, 0);
        this.changePasswordForm = new FormGroup({
            old_password: new FormControl('', [Validators.required]),
            new_password: new FormControl('', [Validators.required, Validators.minLength(6), Validators.pattern(passwordPattern)]),
            confirm_password: new FormControl('', [Validators.required, Validators.minLength(6), Validators.pattern(passwordPattern)])
        });
    }

    clickShowPass(type) {
        if (type == 'old') {
            this.showOld = !this.showOld;
        } else if(type == 'new') {
            this.showNew = !this.showNew;
        } else if(type == 'newCfr') {
            this.showNewCfr = !this.showNewCfr;
        }
    }

    popToast(type:string,title:string,content:string) {
        if(type == 'success') {
            this.toastr.success(content, title);
        } else if(type == 'error') {
            this.toastr.error(content, title);
        } else if(type == 'info') {
            this.toastr.info(content, title);
        } else if(type == 'warning') {
            this.toastr.warning(content, title);
        }
    }

    submitRegisterPassword(a){
        let param = a._value;

        var me = this;
        this.http.patch(apiDescriptor.url+'users/session/change_password',param).subscribe(result2 => {
            var d = JSON.parse(result2['_body']);
            if (result2.status == 200){
                this.popToast('success',' Change Password','Password Has Changed');
                setTimeout(() => {
                this.router.navigate(['/profile/edit-profile']);
                }, 1000);
            }
            else {
                this.popToast('error',' Change Password',d.message);
            }
        }, error2 => {
            var d = JSON.parse(error2['_body']);
            // this.toasterService.pop('error', 'Change Password', d.message);
            this.popToast('error',' Change Password',d.message);
        });
    }
}
