import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { HttpClient } from '../../../../../services/http-client';

@Component({
    selector: 'footer',
    template: require('./footer.component.html'),
    styleUrls: ['./footer.component.css']
})

export class FooterComponent implements OnInit {
    
    public leftFooter: any[];
    public rightFooter: any[];
    public middleFooter: any[];

    constructor(private http: HttpClient, private router: Router) {}

    ngOnInit() {
        this.http.get(apiDescriptor.url+'users/cms/footer').subscribe(result => {
    
            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.leftFooter = d.data.left;
                this.rightFooter = d.data.right;
                this.middleFooter = d.data.middle;
            }
            console.log(this.middleFooter);
        });
    }

    goToStatic(p_slug:string,p_type){
        if (p_type==false){
            if (p_slug == '/static/faqs' || p_slug == '/static/faq') {
                this.router.navigate(['/faqs']);
            } else {
                this.router.navigate([p_slug]);
            }
        }
        else {
            window.open(p_slug);
        }
    }

        

}