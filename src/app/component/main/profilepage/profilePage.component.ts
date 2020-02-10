import {
  Component,Input,
  OnInit,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../globals';
import { HttpClient } from '../../../../services/http-client';
import { Subscription } from 'rxjs/Subscription';
import { AuthService } from '../../../../services/auth';
import { Router,ActivatedRoute } from '@angular/router';
/*
 * We're loading this component asynchronously
 * We are using some magic with es6-promise-loader that will wrap the module with a Promise
 * see https://github.com/gdi2290/es6-promise-loader for more info
 */

declare var require:(any);
declare  var $:any;

@Component({
  selector: 'track-order',
  template: require('./profilePage.view.html'),
})
export class ProfilePageComponent implements OnInit {
    private user: Object = {};
    private accessToken:string = undefined;
    constructor(private http: HttpClient,private au: AuthService,private router: Router) {
        this.subscription = this.au.auth().subscribe(message => {
            if(message) {
                this.accessToken = message['access_token'];

            }
            else {
                this.accessToken = undefined;
                this.router.navigateByUrl('');
                //setTimeout(function(){$("#login-register").modal("show");},200)

            }
        });
    }
    private subscription: Subscription;

    public ngOnInit() {
        
        this.au.checkCredential();
        if (this.accessToken==undefined){
            this.router.navigateByUrl('');
            setTimeout(function(){$("#login-register").modal("show");},200)

        }
        /*this.http.get(apiDescriptor.url+'users/profile/member').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.user = d.data;
                this.user['member_since'] = this.mSince(this.user['registerDate']);

            }
        });*/
    }
    public lo(type:string){

        var me = this;
        setTimeout(function(){
            //me.drp=false;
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

    private mSince(d:string){
        var a = {
            "01": "January",
            "02": "February",
            "03": "March",
            "04": "April",
            "05": "May",
            "06": "June",
            "07": "July",
            "08": "August",
            "09": "September",
            "10": "October",
            "11": "November",
            "12": "December"
        };
        return a[d.split('-')[1]] + ' ' + d.split('-')[0];
    }

}
