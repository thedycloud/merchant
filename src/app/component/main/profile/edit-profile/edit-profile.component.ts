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
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ToastsManager } from 'ng2-toastr';
import * as regex from '../../../../helpers/regex';
import { UserService } from '../user.service';

declare var require:(any);
declare var $:any;

@Component({
    selector: 'edit-profile',
    template: require('./edit-profile.view.html')
})
export class EditProfileComponent implements OnInit {
    private user: Object = {};
    public updateProfileForm: FormGroup;
    

    private order: any[] = [];
    private accessToken: string = undefined;
    private subscription: Subscription;
    genders: any[] = [{'key': 'm', 'value': 'Male', 'selected': false}, {'key': 'f', 'value': 'Female', 'selected': false}];
    constructor(private http: HttpClient,private au: AuthService,private router: Router, public toastr: ToastsManager,
        vcr: ViewContainerRef, private User: UserService,
        public fb: FormBuilder) {
            
            this.toastr.setRootViewContainerRef(vcr);
           
            
            this.updateProfileForm = fb.group({
                email: [null, Validators.compose([Validators.required, Validators.pattern(regex.emailPattern)])],
                username: [null, Validators.compose([Validators.required, Validators.minLength(8), Validators.maxLength(20), Validators.pattern(regex.usernamePatter)])],
                full_name: [null, Validators.compose([Validators.required, Validators.pattern(regex.namePattern)])],
                gender: [''],
                phone: ['', Validators.compose([Validators.pattern(regex.phonePattern), Validators.minLength(12), Validators.maxLength(15)])],
                birth_date: ['']
            })
            this.setUser();
    }

    setUser() {
        this.subscription = this.au.auth().subscribe(message => {
            if(message) {
                this.accessToken = message['access_token'];
                this.http.get(apiDescriptor.url+'users/profile/myaccount').subscribe(result => {
                    if (result.status == 200){
                        var d = JSON.parse(result['_body']);
                        this.user = d.data;
                        if (this.user['phone'] != null) {
                            this.user['phone'] = this.user['phone'].substring(3);
                        }
                        this.user['birth_day'] = this.user['birth_day'].toString().split("-").reverse().join("-");
                        setTimeout(() => {
                        console.log('users', d.data)
                        if(d.data['gender'] == 'm') {
                            this.genders = [{'key': 'm', 'value': 'Male', 'selected': true}, {'key': 'f', 'value': 'Female', 'selected': false}];
                        } else if(d.data['gender'] == 'f') {
                            this.genders = [{'key': 'm', 'value': 'Male', 'selected': false}, {'key': 'f', 'value': 'Female', 'selected': true}];
                        }
                        // console.log(d.data['phone'].substring(3));
                        this.updateProfileForm.controls['full_name'].setValue(d.data['full_name']);
                        this.updateProfileForm.controls['birth_date'].setValue(d.data['birth_day']);
                        this.updateProfileForm.controls['phone'].setValue(d.data['phone']);
                        this.updateProfileForm.controls['gender'].setValue(d.data['gender']);
                        this.updateProfileForm.controls['email'].setValue(d.data['email']);
                        this.updateProfileForm.controls['username'].setValue(d.data['username']);
                        $('.datepicker').datepicker('setDate', this.user['birth_day']);

                        this.User.changeUser(d.data);
                    }, 100);
                    }
                });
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
        // setTimeout(() => {
            // this.updateProfileForm.patchValue({
            //     'email': this.user['email'] ? this.user['email'] : '',
            //     'username': this.user['username'] ? this.user['username'] : '',
            //     'full_name': this.user['full_name'] ? this.user['full_name'] : '',
            //     'gender': this.user['gender'] ? this.user['gender'] : '',
                // 'phone': this.user['phone'] ? this.user['phone'] : '',
                // 'birth_date': this.user['birth_day'] ? this.user['birth_day'] : ''
            // })
            // $(".datepicker").datepicker('setDate', this.user['birth_day'].toString().split("-").reverse().join("-"));
            // $('.datepicker').datepicker('setDate', this.user['birth_day']);
        // }, 500);
    }
    ngOnDestroy() {
        this.subscription.unsubscribe();
    }

    ngAfterViewInit(){
        let data = this.updateProfileForm.value;
        let today = new Date();
        $(document).ready(function () {
            // $(".datepicker").datepicker({
            //     format: 'dd MM yyyy',
            // });
            $('.datepicker').datepicker({
                format: 'dd MM yyyy',
                autoclose:true,
                endDate: '-17Y',
                maxDate: '-17Y'
    
            }).on('changeDate', function (ev) {
                    $(this).datepicker('hide');
                    console.log($(".datepicker").datepicker().val())
                });
    
    
            $('.datepicker').keyup(function () {
                if (this.value.match(/[^0-9]/g)) {
                    this.value = this.value.replace(/[^0-9^-]/g, '');
                }
            });
            $('#labelBirthday').click(function() {
                $(".datepicker").focus();
            });
        })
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

    submitEdit() {
        let data = this.updateProfileForm.value;
        let year;
        let month;
        let date;
        let tanggal = new Date($(".datepicker").datepicker().val());
        year = tanggal.getFullYear();
        month = (tanggal.getMonth() + 1);
        date = (tanggal.getDate());
        data['birth_date'] = year+'-'+month+'-'+date;
        if(data['phone'] != '') {
            data['phone'] = '+62'+data['phone']
        }


        this.http.patch(apiDescriptor.url+'users/profile/update',data).subscribe(result2 => {
            var d = JSON.parse(result2['_body']);
            if (result2.status == 200){
                this.popToast('success',' Profile','Profile Updated');
                // this.router.navigate(['/profile/edit-profile']);
                // location.reload();
                this.subscription.add;
                this.setUser();
                // alert('error ' + d.message)

            }
            else {
                this.popToast('error',' Profile',d.message);
                // alert('error ' + d.message)
            }
        }, error2 => {
            var d = JSON.parse(error2['_body']);
            if(data['phone'] != '') {
                data['phone'] = data['phone'].replace('+62', '');
            }
            // this.toasterService.pop('error', 'Profile', d.message);
            this.popToast('error',' Profile',d.message);
            // alert('error ' + d.message)
        });
    }
}
