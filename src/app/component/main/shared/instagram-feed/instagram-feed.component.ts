import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { HttpClient } from '../../../../../services/http-client';

declare var require:(any);
declare var $:(any);

@Component({
    selector: 'instagram-feed',
    template: require('./instagram-feed.component.html'),
    styleUrls: ['./instagram-feed.component.css']
})

export class InstagramFeedComponent implements OnInit {

    constructor(private http: HttpClient, private router: Router) {}

    ngOnInit() {
        $('.shopinsta-slider').slick({
            infinite: true,
            speed: 300,
            slidesToShow: 3,
            slidesToScroll: 3,
            responsive: [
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
    }

}