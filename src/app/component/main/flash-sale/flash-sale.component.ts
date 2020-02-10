import {
    Component,
    OnInit,
    AfterViewInit,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../globals';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../../../services/auth';
import { HttpClient } from '../../../../services/http-client';
declare var $:any;

declare var require:(any);

@Component({
    selector: 'flash-sale',
    template: require('./flash-sale.component.html')
})


export class FlashSaleComponent implements OnInit, AfterViewInit {
    slug1: String;
    slug2: String;
    flashSaleProduct: any[];
    dateExpiration: any;
    banner: any = [];
    dataTemplate: any = 'ddd|HH|ii|ss';
    dataDatetime: any = '';
    dataReverse: any = 'true';
    dataLabels: any = 'Days|Hours|Minutes|Seconds';
    isEmpty: Boolean;

    constructor(public route: ActivatedRoute, public http: HttpClient, private router: Router){
        this.route.params.subscribe(param => {
            this.slug1 = param['slug1'];
            this.slug2 = param['slug2']
        })

        // this.http.get(apiDescriptor.url+'users/cms/allBanner').subscribe(result => {
        //     if (result.status == 200){
        //         var d = JSON.parse(result['_body']);
        //         console.log(d.data);
        //         var found = false;
        //         for (let i = 0; i < d.data.length; i++) {
        //             if (d.data[i].slug == (this.slug1+'/'+this.slug2)) {
        //                 found = true;
        //                 this.banner = d.data[i];
        //                 // let datetime = new Date(2019,12,11);
        //                 let year;
        //                 let month;
        //                 let date;
        //                 let hours;
        //                 let minutes;
        //                 let seconds;
        //                 let tanggal = new Date(d.data[i].active_to);
        //                 year = tanggal.getFullYear();
        //                 month = (tanggal.getMonth() + 1);
        //                 date = (tanggal.getDate() - 1);
        //                 hours = ('0'+tanggal.getHours()).slice(-2);
        //                 minutes = ('0'+tanggal.getMinutes()).slice(-2);
        //                 seconds = ('0'+tanggal.getSeconds()).slice(-2);
        //                 this.dataDatetime = (year+'-'+month+'-'+date+' '+hours+':'+minutes+':'+seconds);
        //                 this.dataDatetime.toString();
        //                 console.log(this.dataDatetime);
        //             }
        //         }
        //         if (!found) {
        //             this.router.navigate(['/']);
        //         }
        //     }
        // });
        
    }
    
    ngOnInit(){
        this.http.get(apiDescriptor.url+'users/cms/allBanner').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                console.log(d.data);
                for (let i = 0; i < d.data.length; i++) {
                    if (d.data[i].slug == (this.slug1+'/'+this.slug2)) {
                        this.banner = d.data[i];
                        console.log(this.banner.image_url)
                        // let datetime = new Date(2019,12,11);
                        let year;
                        let month;
                        let date;
                        let hours;
                        let minutes;
                        let seconds;
                        let tanggal = new Date(d.data[i].active_to);
                        year = tanggal.getFullYear();
                        month = (tanggal.getMonth() + 1);
                        date = (tanggal.getDate() - 1);
                        hours = ('0'+tanggal.getHours()).slice(-2);
                        minutes = ('0'+tanggal.getMinutes()).slice(-2);
                        seconds = ('0'+tanggal.getSeconds()).slice(-2);
                        this.dataDatetime = (year+'-'+month+'-'+date+' '+hours+':'+minutes+':'+seconds);
                        this.dataDatetime.toString();
                        console.log(d.data[i].active_to)
                        console.log(tanggal);
                        console.log(tanggal.getFullYear());
                        console.log(tanggal.getMonth());
                        console.log(tanggal.getDate());
                        console.log(tanggal.getHours());
                        console.log(tanggal.getMinutes());
                        console.log(tanggal.getSeconds());
                        
                        // this.dataDatetime = datetime.getFullYear()+'-'+('0'+datetime.getMonth()).slice(-2)+'-'+('0'+datetime.getDate()).slice(-2)+' '+('0'+datetime.getHours()).slice(-2)+':'+('0'+datetime.getMinutes()).slice(-2)+':'+('0'+datetime.getSeconds()).slice(-2);
                        // console.log('image', this.dataDatetime)
                        // $(document).ready(function () {
                        //     $('#myFlipper').flipper('init');
                        //     let x = setInterval(function() {
                        //         let countDown = new Date(2019,11,11).getTime();
                        //         let now = new Date().getTime();
                        //         let distance = countDown - now;
                                
                        //         let days = Math.floor(distance / (1000 * 60 * 60 * 24));
                        //         let hours = Math.floor(distance % (1000 * 60 * 60 * 24) / (1000 * 60 * 60));
                        //         let minutes = Math.floor(distance % (1000 * 60 * 60) / (1000 * 60));
                        //         let seconds = Math.floor(distance % (1000 * 60) / 1000);

                        //         document.getElementById("hours").innerHTML = hours+' ';
                        //         document.getElementById("minutes").innerHTML = minutes+' ';
                        //         document.getElementById("seconds").innerHTML = seconds+' ';
                    
                        //         if(distance < 0) {
                        //             clearInterval(x);
                        //             console.log('expired')
                        //         }
                        //     }, 1000)
                        // })
                        // let clock;
                        // $(document).ready(function() {
                        //     clock = $('.clock').FlipClock(10, {
                        //         clockFace: 'HourlyCounter',
                        //         countdown: true
                        //     });
                        // });
    
                    }
                }
            }
        });
        this.http.get(apiDescriptor.url+'users/products/search?category_id=0&brand_id=0&seller_id=0&limit=100&offset=0&filter={"logic":"and","filters":[{"property":"slug","operator":"equals","values":[{"value":"'+this.slug1+'/'+this.slug2+'"}]}]}').subscribe(result => {
            if(result.status == 200) {
                var d = JSON.parse(result['_body']);
                if (d.data.length == 0){
                    this.isEmpty = true
                } else {
                    this.isEmpty = false
                    var pro = []
                    this.flashSaleProduct = []
                    var idx = 0;
                    for (var i=0;i<d.data.result.length;i++){
                        var obj = {}
                        obj['condition'] = 'New';
                        obj['image_main'] = d.data.result[i].image_url;
                        //obj['image_thumbnail'] = [d.data.result[i].image_url];
                        obj['image_thumbnail'] = [];
                        if (d.data.result[i].product_images.length>0){
                            for (var j=0;j<d.data.result[i].product_images.length;j++){
                                if (d.data.result[i].product_images[j].full_image_url.length>0){
                                 obj['image_thumbnail'].push(d.data.result[i].product_images[j].full_image_url)
                                }
     
                            }
                        }
                        else obj['image_thumbnail'] = [d.data.result[i].image_url];
                        obj['image_secondary'] = d.data.result[i].product_images[1].full_image_url
                        obj['num_of_feedback'] = d.data.result[i].count_rating;
                        obj['num_of_order'] = d.data.result[i].num_of_order;
                        obj['num_of_review'] = d.data.result[i].count_rating;
                        obj['price'] = d.data.result[i].price;
                        obj['price_discount'] = d.data.result[i].discount;
                        obj['product_id'] = d.data.result[i].id;
                        obj['product_code'] = d.data.result[i].product_code;
                        obj['product_slug'] = d.data.result[i].slug;
                        obj['product_name'] = d.data.result[i].name;
                        obj['rating'] = d.data.result[i].average_rating;
                        obj['total_stock'] = d.data.result[i].total_stock;
                        obj['seller_id'] = d.data.result[i].seller.id;
                        obj['seller_name'] = d.data.result[i].seller.name;
                        obj['shipping_type'] = '1';
                        obj['seller_reputation'] = d.data.result[i].seller.rating;
                        obj['currency'] = d.data.result[i].currency;
                        obj['sr'] = [0,1,2]
                        obj['discount'] = d.data.result[i].discount;
                        if (d.data.result[i]['discount_type']=='0'){
                            obj['pDisplay'] = d.data.result[i]['price']
                            obj['pType'] = false;
                        }
                        else {
                            obj['pDisplay'] = d.data.result[i]['price_display']
                            obj['pBefore'] = d.data.result[i]['price']
                            obj['pType'] = true;
                            if (d.data.result[i]['discount_type']==1){
                                obj['pDType'] = '';
                            }
                            else obj['pDType'] = '%';
     
                        }
                        if(d.data.result[i].discount>0){
                            obj['is_discount'] = true
                        }
                        else obj['is_discount'] = false
                        pro.push(obj);
                        this.flashSaleProduct.push(obj)
     
                        for (var j=0;j<this.flashSaleProduct[i]['image_thumbnail'].length;j++){
                            this.flashSaleProduct[i]['image_thumbnail'][j] = {idx:idx,image:this.flashSaleProduct[i]['image_thumbnail'][j],cl:(j==0?'active':'')}
                            idx++;
                        }
                    }
                    console.log(this.flashSaleProduct)
                }
            }
        })
    }
    
    ngAfterViewInit(){
        setTimeout(() => {
            $(document).ready(function () {
                $('#myFlipper').flipper('init');
            //     let x = setInterval(function() {
            //         let countDown = new Date(2019,11,11).getTime();
            //         let now = new Date().getTime();
            //         let distance = countDown - now;
                    
            //         let days = Math.floor(distance / (1000 * 60 * 60 * 24));
            //         let hours = Math.floor(distance % (1000 * 60 * 60 * 24) / (1000 * 60 * 60));
            //         let minutes = Math.floor(distance % (1000 * 60 * 60) / (1000 * 60));
            //         let seconds = Math.floor(distance % (1000 * 60) / 1000);
    
            //         document.getElementById("hours").innerHTML = hours+' ';
            //         document.getElementById("minutes").innerHTML = minutes+' ';
            //         document.getElementById("seconds").innerHTML = seconds+' ';
        
            //         if(distance < 0) {
            //             clearInterval(x);
            //             console.log('expired')
            //         }
            //     }, 1000)
            // })
            // let clock;
            // $(document).ready(function() {
            //     clock = $('.clock').FlipClock(10, {
            //         clockFace: 'HourlyCounter',
            //         countdown: true
            //     });
            });
        }, 2000);

    }
}
