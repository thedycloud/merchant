import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { HttpClient } from '../../../../../services/http-client';

declare var require:(any);
declare var $:(any);

@Component({
    selector: 'promo',
    template: require('./promo.component.html'),
    styleUrls: ['./promo.component.css']
})

export class PromoComponent implements OnInit {
    
    public promos: any[];

    constructor(private http: HttpClient, private router: Router) {}

    ngOnInit() {
        this.http.get(apiDescriptor.url+'users/cms/promotion').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.promos = d.data;
                setTimeout(() => {
                    this.promoBanner();
                }, 300);
            }
        });
    }
    promoBanner() {
        $('.slider-promo').slick({
            centerMode: true,
            centerPadding: '350px',
            slidesToShow: 1,
            responsive: [
                {
                    breakpoint: 840,
                    settings: {
                        slidesToShow: 3,
                        slidesToScroll: 3,
                        centerPadding: '0px'
                    }
                },
                {
                    breakpoint: 480,
                    settings: {
                        slidesToShow: 1,
                        slidesToScroll: 1,
                        centerPadding: '0px'
                    }
                }
            ]
        });
    }
}