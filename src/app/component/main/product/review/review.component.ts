import { Component, OnInit, AfterViewInit, ViewContainerRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '../../../../../services/http-client';
import { apiDescriptor } from '../../../../globals';
import { ToastsManager } from 'ng2-toastr';
import { FormBuilder } from '@angular/forms';
import { AuthService } from '../../../../../services/auth';
import { Subscription } from 'rxjs';
declare var $: any;


@Component({
    selector: 'review',
    template: require('./review.component.html'),
    styleUrls: ['./review.component.css']
})

export class ReviewComponent implements OnInit, AfterViewInit {
    subscription: Subscription;
    drp: boolean = false;
    private user;
    private accessToken: string = undefined;
    product: any[] = [];
    productBrand: any[] = [];
    productReview: any[] = [];
    productRating: any[] = [];
    reviewRating_5: any[] = [];
    reviewRating_4: any[] = [];
    reviewRating_3: any[] = [];
    reviewRating_2: any[] = [];
    reviewRating_1: any[] = [];



    constructor(private http: HttpClient,private au: AuthService,private router: Router, public toastr: ToastsManager,
        vcr: ViewContainerRef,
        public fb: FormBuilder, private _activeRoute: ActivatedRoute){

            this._activeRoute.params.subscribe(param=>{
                let id = param['slug'].substr(param['slug'].lastIndexOf('-')).substr(1);
                console.log(id);
                this.http.get(apiDescriptor.url+'users/products/'+id).subscribe(result => {
                    if (result.status == 200){
                        var d = JSON.parse(result['_body']);
                        this.product = d.data;
                        this.productBrand = this.product['brand'];
                        this.productReview = this.product['product_reviews'];
                        this.productRating = this.product['rating'];
                        console.log(this.product);
                        console.log(this.productBrand);
                        console.log(this.productReview);
                        console.log(this.productRating);

                        for (let i = 0; i < this.productReview.length; i++) {
                            if (this.productReview[i]['rating'] == 5) {
                                this.reviewRating_5.push(this.productReview[i]);
                            } else if(this.productReview[i]['rating'] == 4){
                                this.reviewRating_4.push(this.productReview[i]);
                            } else if(this.productReview[i]['rating'] == 3){
                                this.reviewRating_3.push(this.productReview[i]);
                            } else if(this.productReview[i]['rating'] == 2){
                                this.reviewRating_2.push(this.productReview[i]);
                            } else if(this.productReview[i]['rating'] == 1){
                                this.reviewRating_1.push(this.productReview[i]);
                            }
                        }
                        // console.log(this.reviewRating_3);

                    }
                });
            });


    }

    


    ngOnInit(){
        window.scrollTo(0, 0);
    }

    ngAfterViewInit(){

       



    }

    ngOnDestroy() {
       
    }
}