/*
* Angular 2 decorators and services
*/
import {
    Component,
    OnInit,OnDestroy,
    ViewEncapsulation
} from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router,ActivatedRoute } from '@angular/router';

import { Subscription } from 'rxjs/Subscription';
import { AppState } from './app.service';
//import $ from 'jquery';
import { AngularFire, AuthProviders, AuthMethods } from 'angularfire2';
import { AuthService } from '../services/auth';
import { HttpClient } from '../services/http-client';
import { defaultLang, apiDescriptor } from './globals';
import { ToasterContainerComponent, ToasterService} from 'angular2-toaster';

declare var require:(any);
declare  var $:any;
/*
* App Component
* Top Level Component
*/
@Component({
    selector: '[app]',
    encapsulation: ViewEncapsulation.None,
    styleUrls: [
        // './app.component.css'
    ],
    //templateUrl: './app.view.html'
    template: require('./app.view.html'),

    providers: [ToasterService]

})

export class AppComponent implements OnInit, OnDestroy {
    public angularclassLogo = 'assets/img/angularclass-avatar.png';
    public name = 'HOKEBA';
    public url = 'https://twitter.com/AngularClass';
    private toasterService: ToasterService;
    users = {};
    emailLogin:string = '';
    emailPassword:string = '';
    registerForm: FormGroup;
    subscription: Subscription;
    forgotPasswordForm: FormGroup;

    constructor(
        public appState: AppState,
        //public af: AngularFire,
        //public auth$: FirebaseAuthState
        private au: AuthService,
        private http: HttpClient,
        private router: Router,
        toasterService: ToasterService )
        {
            //this.au.checkCredential();
            this.subscription = this.au.auth().subscribe(message => {
                // console.log('newAuth AppComponent',message)
                if (message){
                    if (message.error){
                        this.popToast('error','Login using email',message.error);
                    }
                }
                else {
                    // console.log('not logged in');
                    //router.navigateByUrl('login');
                }
            });
            this.toasterService = toasterService;
        }

        public ngOnInit() {
            // console.log('Initial App State', this.appState.state);
            this.au.checkCredential();
            this.registerForm = new FormGroup({
                full_name: new FormControl('', [Validators.required, Validators.minLength(2)]),
                email: new FormControl('', [Validators.required]),
                password: new FormControl('', [Validators.required, Validators.minLength(2)]),
                birth_date: new FormControl('', [Validators.required]),
                gender: new FormControl('', [])
            });
            this.forgotPasswordForm = new FormGroup({
                forgot_email: new FormControl('', [Validators.required])
            });
            //this.subscription = this.au.auth().subscribe(message => { console.log('newAuth AppComponent',message) });
        }
        popToast(type:string,title:string,content:string) {
            this.toasterService.pop(type, title, content);
        }
        ngOnDestroy() {
            // unsubscribe to ensure no memory leaks
            this.subscription.unsubscribe();
        }
        submitRegister(a){

            let param = a._value;
            param['confirm_password'] = a._value.password;
            param['device_model'] = 'WEB';
            param['device_type'] = 'WEB';
            param['device_id'] = '';
            param['birth_date'] = $('#datepicker-my').val();
            // console.log('submitRegister',JSON.stringify(param,null,2))
            // console.log($('#datepicker-my').val());
            this.http.post(apiDescriptor.url+'users/session/signup',param).subscribe(result2 => {
                var d = JSON.parse(result2['_body']);
                if (result2.status == 200){
                    //var d2 = JSON.parse(result2['_body']);
                    //me.ad = [];
                    //this.comments = d2.data;
                    // console.log('registerEmail',result2)
                    this.popToast('success','Email Registration','User Registered');
                    $("#login-register").modal("hide");
                }
                else {
                    this.popToast('error','Email Registration',d.message);
                }
            }, error2 => {
                // console.log('error',error2)
                var d = JSON.parse(error2['_body']);
                this.popToast('error','Email Registration',d.message);
            });
        }

        forgotPassword(a){

            var param = {
                "email": a._value.forgot_email
            };
            // console.log(param)
            this.http.post(apiDescriptor.url+'users/session/forgot_password',param).subscribe(result2 => {

                if (result2.status == 200){
                    $('#lost').hide();
                    $('.modal-backdrop').css('background', 'transparent');
                    this.router.navigateByUrl('forgot-password-sent');
                    // console.log('requestEmail',result2)
                }
            });
        }

        public login(type:string){
            if (type=='fb'){
                this.au.loginWithFacebook();
                var me = this;
            }
            else if (type=='google'){
                this.au.loginWithGoogle();

            }
            else if (type=='email'){
                this.au.loginWithEmail({email:this.emailLogin,password:this.emailPassword});
            }
            // console.log('login')
            $("#login-register").modal("hide");
            /*$('#login-register').removeAttr('style');
            $('body').removeAttr('style');
            $('#login-register').css('display','none');
            $('#login-register').removeClass('in');
            $('body').removeClass('modal-open');
            $('.with-backdrop').hide();
            $('.modal-backdrop').remove();*/

        }
        public logout(type:string){
            this.au.logout();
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

        ngAfterContentInit(){

            $('.b-header-menu li a.all-menu').click(function (e) {
                e.stopPropagation();
                $(this).toggleClass('actives');
                $('body').append( $('<div class="with-backdrop"></div>') );
                $('#items').toggle(10);
            });

            $('.navbar-cat').click(function (e) {
                e.stopPropagation();
                $(this).toggleClass('active-navbar-cat')
                $('body').append( $('<div class="with-backdrop"></div>') );
                $('#items-categories').toggle(10);
                $('.box-products-category.headerMenu').hide();
            });

            $('.show-list').click(function (e) {
                e.stopPropagation();
                $(this).toggleClass('active-show-list');
                $('.cat-box').hide();
                $(this).next('.cat-box').toggle(10);
            });

            $(document).click(function() {
                $('.actives').removeClass('actives')
                $('#items').hide();
                $('#items-categories').hide();
                $('.with-backdrop').hide();
                $('.box-products-category.headerMenu').hide();
                $('.cat-box').hide();
            });
            $(".black-backdrop").on('shown.bs.modal', function() {
                $('.modal-backdrop').css('background', 'rgba(0,0,0,0.7)');
            });

            $(".black-backdrop").on('hidden.bs.modal', function() {
                $('.modal-backdrop').css('background', 'transparent');
            });

            /*$("#ratePhoneDetail").rateYo({
            rating: 5,
            readOnly: true,
            starWidth: "15px",
            ratedFill: "#ffc600"
        });

        $("#rateSoldFulfil").rateYo({
        rating: 5,
        readOnly: true,
        starWidth: "12px",
        ratedFill: "#49b85d"
    });

    $("#rateAverageProduct").rateYo({
    rating: 5,
    readOnly: true,
    starWidth: "20px",
    ratedFill: "#ffc600"
});

$(".rateReviewProduct").rateYo({
rating: 5,
readOnly: true,
starWidth: "12px",
ratedFill: "#ffc600"
});

$(".rate-review").rateYo({
rating: 5,
readOnly: true,
starWidth: "15px",
ratedFill: "#ffc600"
});

$(".rate-list-product").rateYo({
rating: 5,
readOnly: true,
starWidth: "15px",
ratedFill: "#ffc600"
});*/

// $('[data-toggle="tooltip"]').tooltip();

/*$('#bought-carousel').owlCarousel({
loop:true,
margin:10,
responsiveClass:true,
responsive:{
0:{
items:1,
nav:true
},
600:{
items:3,
nav:false
},
1000:{
items:4,
nav:true,
loop:false
}
}
})

$('#home-carousel').owlCarousel({
loop:true,
margin:0,
responsiveClass:true,
responsive:{
0:{
items:1,
nav:true
},
600:{
items:3,
nav:false
},
1000:{
items:4,
nav:true,
loop:false
}
}
})*/

$(document).on('click','.searchbychar', function(event) {
    event.preventDefault();
    let target = "#" + this.getAttribute('data-target');
    $('html, body').animate({
        scrollTop: $(target).offset().top
    }, 1000);
});

let b_heade_menu = $('.b-header-menu');

$(window).scroll(function () {
    if ($(this).scrollTop() > 136) {
        b_heade_menu.addClass("f-menu");
    } else {
        b_heade_menu.removeClass("f-menu");
    }
});

// $("#drop-contact").dropzone({ url: "/file/post" });

let selectedInput = null;
$(function() {
    $('.mini-search').focus(function() {
        $('.input-group.adds .input-group-addon').addClass('focus')
    }).blur(function(){
        $('.input-group.adds .input-group-addon').removeClass('focus')
    });
});


function addCommas(nStr)
{
    nStr += '';
    let x = nStr.split('.');
    let x1 = x[0];
    let x2 = x.length > 1 ? '.' + x[1] : '';
    let rgx = /(\d+)(\d{3})/;
    while (rgx.test(x1)) {
        x1 = x1.replace(rgx, '$1' + ',' + '$2');
    }
    return x1 + x2;
}

/*$(function() {
$( "#slider-range" ).slider({
range: true,
min: 0,
max: 10,
step: 1,
values: [ 0, 0 ],
slide: function( event, ui ) {
$( "#amount2" ).val( "$" + addCommas(ui.values[ 0 ].toFixed(2)) + " - $" + addCommas(ui.values[ 1 ].toFixed(2)) );
$( "#amount_high2" ).val(ui.values[ 0 ].toFixed(2));
$( "#amount_low2" ).val(ui.values[ 1 ].toFixed(2) - .01 );
}
});
});*/

/*$('.carousel.slide').carousel({
interval: false
});*/

// handles the carousel thumbnails
/*$('[id^=carousel-selector-]').click( function(){
var id_selector = $(this).attr("id");
var id = id_selector.substr(id_selector.length -1);
id = parseInt(id);
$('.carousel.slide').carousel(id);
$('[id^=carousel-selector-]').removeClass('selected');
$(this).addClass('selected');
});

// when the carousel slides, auto update
$('.carousel.slide').on('slid', function (e) {
var id = $('.item.active').data('slide-number');
id = parseInt(id);
$('[id^=carousel-selector-]').removeClass('selected');
$('[id=carousel-selector-'+id+']').addClass('selected');
});*/

/*$("#datepicker-my").datepicker();
$('#btn-datepicker').click(function() {
$("#datepicker-my").focus();
});*/

/*******************************
* ACCORDION WITH TOGGLE ICONS
*******************************/
function toggleIcon(e) {
    $(e.target)
    .prev('.panel-heading')
    .find(".more-less")
    // .toggleClass('glyphicon-plus glyphicon-minus');
    .toggleClass('fa-angle-down fa-angle-up');
}
$('.panel-group').on('hidden.bs.collapse', toggleIcon);
$('.panel-group').on('shown.bs.collapse', toggleIcon);

/*******************************
* ACCORDION WITH TOGGLE ICONS
*******************************/
function toggleIconTrack(e) {
    $(e.target)
    .prev('.panel-heading')
    .find(".more-lesss")
    // .toggleClass('glyphicon-plus glyphicon-minus');
    .toggleClass('fa-caret-right fa-caret-down');
}
$('.panel-group').on('hidden.bs.collapse', toggleIconTrack);
$('.panel-group').on('shown.bs.collapse', toggleIconTrack);


// SELLER PAGE

// Add slideDown animation to Bootstrap dropdown when expanding.
$('.seller-page .dropdown').on('show.bs.dropdown', function() {
    $(this).find('.dropdown-menu').first().stop(true, true).slideDown();
});

// Add slideUp animation to Bootstrap dropdown when collapsing.
$('.seller-page .dropdown').on('hide.bs.dropdown', function() {
    $(this).find('.dropdown-menu').first().stop(true, true).slideUp();
});

$(".seller-page .dropdown").on("show.bs.dropdown hide.bs.dropdown", function(){
    $(this).find(".fa-angle-right").toggleClass("fa-angle-down");
});

/*$('#bestselling-carousel').owlCarousel({
loop:true,
margin:10,
responsiveClass:true,
responsive:{
0:{
items:1,
nav:true
},
600:{
items:2,
nav:false
},
1000:{
items:3,
nav:true,
loop:false
}
}
})*/

/*$('.datepicker').datepicker({
format: 'mm/dd/yyyy',
startDate: '-3d'
});*/

// Add slideUp animation to Bootstrap dropdown when collapsing.
$('.settel-table .dropdown').on('hide.bs.dropdown', function() {
    $(this).find('.dropdown-menu').first().stop(true, true).slideUp();
});

$(".settel-table .dropdown").on("show.bs.dropdown hide.bs.dropdown", function(){
    $(this).find(".fa-plus").toggleClass("fa-minus");
});




}

}

/*
* Please review the https://github.com/AngularClass/angular2-examples/ repo for
* more angular app examples that you may copy/paste
* (The examples may not be updated as quickly. Please open an issue on github for us to update it)
* For help or questions please contact us at @AngularClass on twitter
* or our chat on Slack at https://AngularClass.com/slack-join
*/
