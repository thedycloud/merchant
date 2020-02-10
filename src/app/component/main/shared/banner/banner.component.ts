import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { HttpClient } from '../../../../../services/http-client';

declare var require:(any);
declare var $:(any);

@Component({
    selector: 'banner',
    template: require('./banner.component.html'),
    styleUrls: ['./banner.component.css']
})

export class BannerComponent implements OnInit {
    
    public banners: any[];

    constructor(private http: HttpClient, private router: Router) {}

    ngOnInit() {
        this.http.get(apiDescriptor.url+'users/cms/allBanner').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.banners = d.data;
                console.log(d.data)
                setTimeout(() => {
                    this.mainCarouselInit();
                }, 300);
            }
        });
    }

    mainCarouselInit() {
        $(".single-item").slick({
            dots: true,
            lazyLoad: 'progressive',
            autoplay: true,
            autoplaySpeed: 2500,
            speed: 1000
        });
    }

    redirect(url, open, extUrl, type) {
        console.log('clicked', extUrl)
        if(extUrl == '') {
            if(type == true) {
                this.router.navigate(['/flash-sale/'+url])
            } else {
                this.router.navigate(['/products/'+url])
            }
        } else {
            window.open(extUrl, "_blank")
        }
        // if(open == false) {
        //     if(type == false) {
        //         this.router.navigate(['/'+url])
        //         console.log('clicked, false, false')
        //     } else {
        //         this.router.navigate(['/flash-sale/'+url])
        //         console.log('clicked, false, true')
        //     }
        // } else {
        //     if(extUrl != '') {
        //         this.router.navigateByUrl(extUrl)
        //     }
        //     console.log('clicked, true')
        // }
    }

}