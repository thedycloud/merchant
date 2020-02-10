import {
  Component,
  OnInit,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { HttpClient } from '../../../../../services/http-client';
import {ToasterContainerComponent, ToasterService} from 'angular2-toaster';

declare var require:(any);

@Component({
  selector: 'my-return',
  template: require('./return.view.html'),
  styleUrls:['style.css'],
  providers: [ToasterService]
})
export class ReturnComponent implements OnInit {
    private order:any[] = [];
    private return:any[] = [];
    private cancel:any[] = [];
    private returnStat:Boolean = true;
    private cancelStat:Boolean = true;
    private lastStatusShow: Object = {};
    private toasterService: ToasterService;
    constructor(
        private http: HttpClient,
        toasterService: ToasterService
        ) {
            this.toasterService = toasterService;
        }

  public ngOnInit() {
      window.scrollTo(0, 0);

      /*this.http.get(apiDescriptor.url+'users/order/cancel?limit=1000&offset=0').subscribe(result2 => {
          if (result2.status == 200){
              var d = JSON.parse(result2['_body']);
              console.log('cancel',d)
              this.cancel = d.data;
              if (this.cancel.length>0) this.cancelStat = false

          }
      });*/
      this.setData();
  }
  private setData(){
      this.http.get(apiDescriptor.url+'users/order/returnV2?limit=1000&offset=0').subscribe(result2 => {
          if (result2.status == 200){
              var d = JSON.parse(result2['_body']);
              this.return = d.data;
              if (this.return.length>0) {
                  this.returnStat = false
                  for (var i=0;i<this.return.length;i++){
                      this.return[i]['total_retur'] = this.return[i].returns.length
                      this.return[i]['od'] = this.monthString(this.return[i].order_date.split('-')[1]) + ' ' +
                        this.return[i].order_date.split('-')[2] + ', ' +
                        this.return[i].order_date.split('-')[0]
                      var t = 0;
                      for (var j=0;j<this.return[i].returns.length;j++){
                          t += this.return[i].returns[j].items.length
                          this.lastStatusShow[this.return[i].returns[j].return_id] = {status:''}
                          if (this.return[i].returns[j].status_shipping!=null){
                              var k = '';
                              for (var key in this.return[i].returns[j].status_shipping){
                                  this.lastStatusShow[this.return[i].returns[j].return_id][key+'_date'] = this.return[i].returns[j].status_shipping[key].date
                                  if (this.return[i].returns[j].status_shipping[key].status==true) k = key
                              }
                              this.getLastStatus(k,this.return[i].returns[j].return_id)
                          }
                          else {
                              this.lastStatusShow[this.return[i].returns[j].return_id]['return_date'] = this.return[i].returns[j].return_date
                              this.getLastStatus('return',this.return[i].returns[j].return_id)
                          }
                      }
                      this.return[i]['total_product'] = t
                  }
              }
          }
      });
  }
  private receivedRetur(id){
      this.http.patch(apiDescriptor.url+'users/order/return/update/'+id,{}).subscribe(result2 => {
          if (result2.status == 200){
              this.toasterService.pop('success', 'Return Processed', 'Success Add Return');
              this.setData();
          }
          else {
              this.toasterService.pop('error', 'Cannot Add Retur', 'Return already processed');
          }
      }, error2 => {
          this.toasterService.pop('error', 'Cannot Add Retur', 'Return already processed');
      });
  }
  private getLastStatus(stat,id){
      //this.lastStatusShow[id].stat = true;
      if (stat=='processing') {
          this.lastStatusShow[id].date = this.lastStatusShow[id].processing_date
          this.lastStatusShow[id].status = 'Processing'
      }
      else if (stat=='shipped') {
          this.lastStatusShow[id].date = this.lastStatusShow[id].shipped_date
          this.lastStatusShow[id].status = 'Shipped'
      }
      else if (stat=='completed') {
          this.lastStatusShow[id].date = this.lastStatusShow[id].completed_date
          this.lastStatusShow[id].status = 'Completed'
      }
      else {
          this.lastStatusShow[id].date = this.lastStatusShow[id].return_date
          this.lastStatusShow[id].status = 'Return'
      }
  }
  private monthString(d:string){
      var a = {
          "01": "Jan",
          "02": "Feb",
          "03": "Mar",
          "04": "Apr",
          "05": "May",
          "06": "Jun",
          "07": "Jul",
          "08": "Aug",
          "09": "Sep",
          "10": "Oct",
          "11": "Nov",
          "12": "Dec"
      };
      return a[d];
  }

}
