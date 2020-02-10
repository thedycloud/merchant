/*
* Angular 2 decorators and services
*/
import {
    Component,
    OnInit, OnDestroy,
    ViewEncapsulation, ViewChild, ViewContainerRef
} from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router, NavigationEnd,ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs/Subscription';
import { AppState } from './app.service';
import { AngularFire, AuthProviders, AuthMethods } from 'angularfire2';
import { AuthService } from '../services/auth';
import { CartService } from '../services/cart-service';
import { HttpClient } from '../services/http-client';
import { defaultLang, apiDescriptor } from './globals';
import { ToasterContainerComponent, ToasterService } from 'angular2-toaster';
import { ShowHideInput } from './helper/show-hide-input';
import { CookieService } from 'angular2-cookie/core';
import { Title } from '@angular/platform-browser';
import { ToastsManager } from 'ng2-toastr';

declare var require:(any);
declare  var $:any;
/*
* App Component
* Top Level Component
*/
@Component({
    selector: '[app]',
    encapsulation: ViewEncapsulation.None,
    template: require('./app.view.html'),
    providers: [ToasterService],
    styleUrls: [
        '../../node_modules/ng2-toastr/bundles/ng2-toastr.min.css'
    ]
})

export class AppComponent implements OnInit, OnDestroy {
    public angularclassLogo = 'assets/img/angularclass-avatar.png';
    public name = 'HOKEBA';
    public url = 'https://twitter.com/AngularClass';
    private toasterService: ToasterService;
    private countHome = 0;
    public users = {};
    public emailLogin:string = '';
    public emailPassword:string = '';
    public registerForm: FormGroup;
    public subscription: Subscription;
    public forgotPasswordForm: FormGroup;
    public showLogin = false;
    public showRegister = false;
    private loginType:Object = {type:'',uid:''};
    public seoFooter: any;

    @ViewChild('passLogin') loginShowHideDirective;
    @ViewChild('passRegister') registerShowHideDirective;

    constructor(
        public appState: AppState,
        private au: AuthService,
        private http: HttpClient,
        private router: Router,
        toasterService: ToasterService,
        private _cookieService: CookieService,
        private titleService: Title,
        public toastr: ToastsManager,
        vcr: ViewContainerRef,
        private activatedRoute: ActivatedRoute )
        {
            this.toastr.setRootViewContainerRef(vcr);
            // this.toasterService = toasterService;
        }
        // goToHome(){
        //     this._cookieService['put']('countHome','true');
        //     this.router.navigateByUrl('');
        // }
        // private goToSellerCenter(){
        //     $("#login-register").modal("hide");
        //     this.router.navigateByUrl('seller-center');
        // }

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

        public ngOnInit() {
            this.au.checkCredential();
        }
        // popToast(type:string,title:string,content:string) {
        //     this.toasterService.pop(type, title, content);
        // }
        ngOnDestroy() {
            // unsubscribe to ensure no memory leaks
            this.subscription.unsubscribe();
        }
        //     // SELLER PAGE

        //     // Add slideDown animation to Bootstrap dropdown when expanding.
        //     $('.seller-page .dropdown').on('show.bs.dropdown', function() {
        //         $(this).find('.dropdown-menu').first().stop(true, true).slideDown();
        //     });

        //     // Add slideUp animation to Bootstrap dropdown when collapsing.
        //     $('.seller-page .dropdown').on('hide.bs.dropdown', function() {
        //         $(this).find('.dropdown-menu').first().stop(true, true).slideUp();
        //     });

        //     $(".seller-page .dropdown").on("show.bs.dropdown hide.bs.dropdown", function(){
        //         $(this).find(".fa-angle-right").toggleClass("fa-angle-down");
        //     });



        //     // Add slideUp animation to Bootstrap dropdown when collapsing.
        //     $('.settel-table .dropdown').on('hide.bs.dropdown', function() {
        //         $(this).find('.dropdown-menu').first().stop(true, true).slideUp();
        //     });

        //     $(".settel-table .dropdown").on("show.bs.dropdown hide.bs.dropdown", function(){
        //         $(this).find(".fa-plus").toggleClass("fa-minus");
        //     });

        // }

    }
