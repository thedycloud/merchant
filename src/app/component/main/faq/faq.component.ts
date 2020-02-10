import { Component, OnInit, AfterViewInit, ViewContainerRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '../../../../services/http-client';
import { apiDescriptor } from '../../../globals';
import { ToastsManager } from 'ng2-toastr';
import { FormBuilder } from '@angular/forms';
import { AuthService } from '../../../../services/auth';
import { Subscription } from 'rxjs';
declare var $: any;


@Component({
    selector: 'faq',
    template: require('./faq.component.html'),
    styleUrls: ['./faq.component.css']
})

export class FaqComponent implements OnInit, AfterViewInit {
    subscription: Subscription;
    drp: boolean = false;
    private user;
    private accessToken: string = undefined;
    faq_list: any[] = [];
    faq_list_detail: any[] = [];
    faq_list_slug: any[] = [];
    faq_detail_by_slug: any[] = [];
    faqFix: {};

    constructor(private http: HttpClient,private au: AuthService,private router: Router, public toastr: ToastsManager,
        vcr: ViewContainerRef,
        public fb: FormBuilder){
         
            this.http.get(apiDescriptor.url+'users/cms/faq').subscribe(result => {
                if (result.status == 200){
                    var d = JSON.parse(result['_body']);
                    // console.log('prodesc',d)
                    this.faq_list = d.data.faq_list;
                    console.log(this.faq_list);
                    setTimeout(() => {
                        for (let i = 0; i < this.faq_list.length; i++) {
                            for (let j = 0; j < this.faq_list[i]['detail'].length; j++) {
                                this.http.get(apiDescriptor.url+'users/cms/faq/'+this.faq_list[i]['detail'][j]['faq_slug']).subscribe(result =>{
                                    if(result.status == 200){
                                        var d = JSON.parse(result['_body']);
                                        this.faq_list[i]['detail'][j]['content'] = d.data.content;
                                        document.getElementById(`answer_${this.faq_list[i]['detail'][j]['faq_slug']}`).innerHTML = this.faq_list[i]['detail'][j]['content'];
                                        console.log(this.faq_list);
                                    }
                                }); 
                                
                            }
                            
                        }
                    }, 1000);
                    
                    }
                });
                                    
                


    }

    


    ngOnInit(){
        setTimeout(() => {
            console.log(this.faq_detail_by_slug);
            var container;
            var answer;
            var trigger;
            // for (let i = 0; i < this.faq_list.length; i++) {
            //     detail.push(this.faq_list[i]['detail']);
            //     for (let j = 0; j < detail.length; j++) {
            //         for (let k = 0; k < detail[j].length; k++) {
            //             var id = detail[j][k]['faq_id'];
                       
            //         }
            //     }
            //     console.log(detail);
            // }
            
            $(".open").click(function() {
                container = $(this).parents(`.topic`);
                answer = container.find(".answer");
                trigger = container.find(".faq-t");
                answer.slideToggle(200);
                if (trigger.hasClass("faq-o")) {
                    trigger.removeClass("faq-o");
                } else {
                    trigger.addClass("faq-o");
                }
                
                if (container.hasClass("expanded")) {
                    container.removeClass("expanded");
                } else {
                    container.addClass("expanded");
                }
            });                        
        }, 2000);

    }

    ngAfterViewInit(){

       



    }

    ngOnDestroy() {
       
    }
}