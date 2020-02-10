import { Component, OnInit } from '@angular/core';
import { Router }            from '@angular/router';
import { TranslateService } from '../../translate';
import { defaultLang,apiDescriptor } from '../globals';
import { HttpClient } from '../../services/http-client';
import { ActivatedRoute } from '@angular/router';
declare var require:(any);

@Component({
    // moduleId: module.id,
    selector: '[activate]',
    //templateUrl: './app/footer/footer.component.html'
    template: require('./activate.view.html')
    // styleUrls: [ './home.component.css' ]
})
export class ActivateComponent implements OnInit {
    public orderStatusText: string;
    public sellOnHokebaText: string;
    public merchantCornerText: string;
    public customerCareText: string;
    public downloadAppText: string;
    public supportedLangs: any[];
    sub: any;
    success: boolean = false;
    failed: boolean = false;
    errMsg:string = '';

    constructor(private _translate: TranslateService, private http: HttpClient,private route: ActivatedRoute) {

    }

    public ngOnInit() {
        this.sub = this.route.params.subscribe(params => {
           console.log('routerParams',params)
           var code = {
              //"code": "F25F6A76141B4ADAED427079F9C7801F437A814146390B508F8A5408A8D26FF27911F0B4C4DFAE28E01AB47E73B74178"
              "code": params['id']
            }

           this.http.patch(apiDescriptor.url+'merchants/session/activate',code).subscribe(result => {

               if (result.status == 200){
                   var d = JSON.parse(result['_body']);
                   console.log('activate',d)
                   this.success = true;
                   this.failed = false;
                   /*me.ad = [];
                   me.ad[0] = d.data;
                   console.log('articleDetail',me.ad)

                   this.http.get(apiDescriptor.url+'users/articles/'+me.ad[0].id+'/comments?offset=0&limit=10').subscribe(result2 => {

                       if (result2.status == 200){
                           var d2 = JSON.parse(result2['_body']);
                           //me.ad = [];
                           me.comments = d2.data;
                           console.log('articleComments',me.comments)

                       }
                   });*/
               }
           },
            error => {
                this.failed = true;
                this.success = false;
                this.errMsg = 'Oops!! Something went wrong'
            });
          });
        /*this.http.patch(apiDescriptor.url+'merchants/session/activate').subscribe(result => {

            if (result.status == 200){
                var d = JSON.parse(result['_body']);
                this.leftFooter = d.data.left;
                this.middleFooter = d.data.middle;
                for (var i=0;i<this.leftFooter.length;i++){
                    this.leftFooter[i]['slug'] = this.leftFooter[i].page_url.split('/')[2]
                }
                for (var i=0;i<this.middleFooter.length;i++){
                    this.middleFooter[i]['slug'] = this.middleFooter[i].page_url.split('/')[2]
                }

            }
        });*/

    }
    private isCurrentLang(lang: string) {
        return lang === this._translate.currentLang;
    }

    private selectLang(lang: string) {
        // set default;
        this._translate.use(lang);
    }

    private refreshText() {
        this.orderStatusText = this._translate.instant('order status');
        this.sellOnHokebaText = this._translate.instant('sell on hokeba');
        this.merchantCornerText = this._translate.instant('merchant corner');
        this.customerCareText = this._translate.instant('customer care');
        this.downloadAppText = this._translate.instant('download app');
    }
    private subscribeToLangChanged() {
        return this._translate.onLangChanged.subscribe(x => this.refreshText());
    }


}
