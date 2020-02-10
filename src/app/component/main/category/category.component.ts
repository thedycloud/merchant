import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router, NavigationEnd,ActivatedRoute } from '@angular/router';
import { HttpClient } from '../../../../services/http-client';
import { defaultLang, apiDescriptor } from '../../../globals';
import { ToasterContainerComponent, ToasterService, ToasterConfig } from 'angular2-toaster';
import { Title } from '@angular/platform-browser';
import { Subscription } from 'rxjs/Subscription';
import { AuthService } from '../../../../services/auth';

declare var $:any;

@Component({
    selector: 'category',

    template: require('./category.component.html'),
    styleUrls: ['./category.component.css']
})

export class CategoryComponent implements OnInit {
    
    private toasterService: ToasterService;
    public subscription: Subscription;
    message: String;
    categoryLvl2: any[];
    categoryLvl3: any[];
    
    constructor(
        private http: HttpClient,
        private router: Router,
        toasterService: ToasterService,
        private titleService: Title,
        private au: AuthService,
        private activatedRoute: ActivatedRoute
    ) {
        this.toasterService = toasterService;
    }

    ngOnInit() {
        this.http.get(apiDescriptor.url+'users/cms/categories').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                let category = d.data;
                for(let i=0;i<category.length;i++) {
                    console.log(category[i])
                    if(category[i].name.toLowerCase() == 'jewelry' || category[i].name.toLowerCase() == 'jewellery' || category[i].name.toLowerCase() == 'jewelery') {
                        this.categoryLvl2 = category[i].sub_category;
                    }
                }
            }
        })
    }
    // ngOnDestroy() {
    //     // unsubscribe to ensure no memory leaks
    //     this.subscription.unsubscribe();
    // }
    popToast(type:string,title:string,content:string) {
        this.toasterService.pop(type, title, content);
    }
    ngAfterViewInit(){

    }

    subscribe() {
        // $('#subscribePopClose').click();
        // alert("subscribed");
    }
}