import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { HttpClient } from '../../../../../services/http-client';

declare var require:(any);
declare var $:(any);

@Component({
    selector: 'media',
    template: require('./media.component.html'),
    styleUrls: ['./media.component.css']
})

export class MediaComponent implements OnInit {
    
    public medias: any[];

    constructor(private http: HttpClient, private router: Router) {}

    ngOnInit() {
        this.http.get(apiDescriptor.url+'users/cms/partner').subscribe(result => {
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.medias = d.data;
                if(this.medias.length > 6)  {
                    setTimeout(() => {
                        this.mediaPartner();
                    }, 1000);
                }
            }
        });
    }

    mediaPartner() {
        $('.featuredby-slider').slick({
            infinite: true,
            speed: 300,
            slidesToShow: 6,
            slidesToScroll: 6
        });
    }
}