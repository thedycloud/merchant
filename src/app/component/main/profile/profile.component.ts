import {
    Component,
    OnInit,
    ViewContainerRef,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../globals';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { AuthService } from '../../../../services/auth';
import { ToastsManager } from 'ng2-toastr';
import { FormBuilder } from '@angular/forms';
import { HttpClient } from '../../../../services/http-client';
import { UserService } from './user.service';

declare var require:(any);
declare var $:any;

@Component({
    selector: 'profile',
    template: require('./profile.view.html'),
    styles: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
    private user: Object = {};
    private order: any[] = [];
    private accessToken: string = undefined;
    private subscription: Subscription;
    constructor(private http: HttpClient,private au: AuthService,private router: Router, public toastr: ToastsManager,
        vcr: ViewContainerRef, private User: UserService,
        public fb: FormBuilder) {
        this.subscription = this.au.auth().subscribe(message => {
            if(message) {
                this.accessToken = message['access_token'];
                this.setData();
            }
            else {
                this.accessToken = undefined;
                this.router.navigateByUrl('');
            }
        });
    }

    public ngOnInit() {
        window.scrollTo(0, 0);
        this.au.checkCredential();
        this.User.currentUser.subscribe(user => user ? this.user = user : this.setData());
    }

    ngOnDestroy() {
        this.subscription.unsubscribe();
    }

    private setData(){
        this.http.get(apiDescriptor.url+'users/profile/myaccount').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.user = d.data;
                this.User.changeUser(d.data);
            }
        });
    }
    logout() {
        let me = this;
        $('#logoutPopClose').click();
        setTimeout(function(){
            me.user= {
                access_token: '',
                email: undefined,
                expired_date: '',
                first_name: '',
                full_name: '',
                last_name: '',
                provider: ''
            };
            me.au.logout();
        },100)
    }
}
