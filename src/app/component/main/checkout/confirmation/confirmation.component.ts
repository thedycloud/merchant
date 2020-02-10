import {
    Component,
    OnInit,
    ViewContainerRef,
    AfterViewInit,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '../../../../../services/http-client';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../../../services/auth';
import { ToastsManager } from 'ng2-toastr';
import { FormBuilder } from '@angular/forms';

declare var require:(any);
declare var $: any;

@Component({
    selector: 'confirmation',
    template: require('./confirmation.component.html')
})
export class ConfirmationComponent implements OnInit, AfterViewInit {
    subscription: Subscription;
    drp: boolean = false;
    private user;
    private accessToken: string = undefined;


    constructor(private http: HttpClient,private au: AuthService,private router: Router, public toastr: ToastsManager,
        vcr: ViewContainerRef,
        public fb: FormBuilder){
            this.subscription = this.au.auth().subscribe(message => {
            if (message){
                if (!message.error){
                    this.accessToken = message['access_token'];
                    this.user=message;
                    this.drp=true;
                }
            }
            else {
                this.drp=false;
                this.user = {
                    access_token: '',
                    email: undefined,
                    expired_date: '',
                    first_name: '',
                    full_name: '',
                    last_name: '',
                    provider: ''
                }
                this.accessToken = undefined;
                this.router.navigateByUrl('');
            }
        });
    }


    ngOnInit(){
        
    }

    ngOnDestroy() {
        this.subscription.unsubscribe();
    }

    ngAfterViewInit(){
        //Date Picker
		  $('.datepicker').datepicker({
            format: 'mm/dd/yyyy',
            startDate: '-3d'
        });
    }
    
}
