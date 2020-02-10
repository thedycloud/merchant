import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { HttpClient } from '../../../../../services/http-client';

declare var require:(any);
declare var $:(any);

@Component({
    selector: 'brand',
    template: require('./brand.component.html'),
    styleUrls: ['./brand.component.css']
})

export class BrandComponent implements OnInit {
    
    public brands: any[];

    constructor(private http: HttpClient, private router: Router) {}

    ngOnInit() {
        this.http.get(apiDescriptor.url+'users/cms/brand').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.brands = d.data;
                if(this.brands.length > 0) {
                    setTimeout(() => {
                        this.brandCarouselInit();
                    }, 300);
                }
            }
        });
    }
    
    brandCarouselInit() {
        $('.featured-slider').slick({
            infinite: true,
            speed: 300,
            slidesToShow: 6,
            slidesToScroll: 6,
            responsive: [
                {
                    breakpoint: 1024,
                    settings: {
                        slidesToShow: 3,
                        slidesToScroll: 3,
                        infinite: true,
                        dots: true
                    }
                },
                {
                    breakpoint: 600,
                    settings: {
                        slidesToShow: 2,
                        slidesToScroll: 2
                    }
                },
                {
                    breakpoint: 480,
                    settings: {
                        slidesToShow: 1,
                        slidesToScroll: 1
                    }
                }
            ]
        });
        // $('.header-slider').slick({
        //     infinite: true,
        //     speed: 300,
        //     slidesToShow: 6,
        //     slidesToScroll: 6,
        //     responsive: [
        //         {
        //             breakpoint: 1024,
        //             settings: {
        //                 slidesToShow: 3,
        //                 slidesToScroll: 3,
        //                 infinite: true,
        //                 dots: true
        //             }
        //         },
        //         {
        //             breakpoint: 600,
        //             settings: {
        //                 slidesToShow: 2,
        //                 slidesToScroll: 2
        //             }
        //         },
        //         {
        //             breakpoint: 480,
        //             settings: {
        //                 slidesToShow: 1,
        //                 slidesToScroll: 1
        //             }
        //         }
        //     ]
        // });
    }
}