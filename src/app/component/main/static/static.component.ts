import {
    Component,
    OnInit,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../globals';
import { HttpClient } from '../../../../services/http-client';
import { ActivatedRoute } from '@angular/router';

declare var require:(any);

@Component({
    selector: 'static-page',
    template: require('./static.view.html')
})
export class StaticComponent implements OnInit {
    private content: any[];
    sub: any;
    constructor(
        private http: HttpClient,
        private route: ActivatedRoute) {}

    public ngOnInit() {
        window.scrollTo(0, 0);
        this.sub = this.route.params.subscribe(params => {
            this.content = [];
            window.scrollTo(0,0);
            this.http.get(apiDescriptor.url+'users/cms/static/'+params['slug']).subscribe(result => {
                if (result.status == 200){
                    var d = JSON.parse(result['_body']);
                    this.content = []
                    this.content.push(d.data);
                    console.log(d.data);
                } else {
                        console.log(result);
                }
            }, error => {
                console.log(error)
            });
        });
    }
}
