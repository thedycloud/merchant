import {
    Component,
    OnInit,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { HttpClient } from '../../../../../services/http-client';

declare var require:(any);

@Component({
    selector: 'my-order',
    template: require('./order.view.html'),
})
export class OrderComponent implements OnInit {
    private order:any[] = [];
    private lastStatusShow: Object = {};
    private limitOrder: number = 5;
    constructor(
        private http: HttpClient
    ) {

    }

    public ngOnInit() {
        window.scrollTo(0, 0);
        this.setData();
    }
    private getLastStatus(stat,id){
        this.lastStatusShow[id].stat = true;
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


    }
    private setData(){
        this.http.get(apiDescriptor.url+'users/order/lists?limit='+this.limitOrder+'&offset=0').subscribe(result2 => {
            if (result2.status == 200){
                var d = JSON.parse(result2['_body']);
                this.order = d.data;
                console.log('myorder',this.order)
                for (var i=0;i<this.order.length;i++){
                    this.order[i]['od']=this.order[i].order_date.split('T')[0].split('-')[2] +
                    '/' + this.order[i].order_date.split('T')[0].split('-')[1] +
                    '/' + this.order[i].order_date.split('T')[0].split('-')[0]
                    for (var j=0;j<this.order[i]['sellers'].length;j++){
                        this.lastStatusShow[this.order[i]['sellers'][j].id] = {stat:false}
                        this.order[i]['sellers'][j]['ed']=this.order[i]['sellers'][j].edate.split('-')[2] +
                        '/' + this.order[i]['sellers'][j].edate.split('-')[1] +
                        '/' + this.order[i]['sellers'][j].edate.split('-')[0];
                        if (this.order[i].sellers[j].order_status['processing_detail'].last_status_date.length>0){
                            this.lastStatusShow[this.order[i]['sellers'][j].id]['processing_date']=
                            this.order[i]['sellers'][j].order_status['processing_detail'].last_status_date.split('-')[2].split(' ')[0] +
                            '/' + this.order[i]['sellers'][j].order_status['processing_detail'].last_status_date.split('-')[1] +
                            '/' + this.order[i]['sellers'][j].order_status['processing_detail'].last_status_date.split('-')[0];
                        }
                        else this.lastStatusShow[this.order[i]['sellers'][j].id]['processing_date']='-'
                        if (this.order[i].sellers[j].order_status['shipped_detail'].last_status_date.length>0){
                            this.lastStatusShow[this.order[i]['sellers'][j].id]['shipped_date']=this.order[i]['sellers'][j].order_status['shipped_detail'].last_status_date.split('-')[2].split(' ')[0] +
                            '/' + this.order[i]['sellers'][j].order_status['shipped_detail'].last_status_date.split('-')[1] +
                            '/' + this.order[i]['sellers'][j].order_status['shipped_detail'].last_status_date.split('-')[0];
                        }
                        else this.lastStatusShow[this.order[i]['sellers'][j].id]['shipped_date']='-'
                        if (this.order[i].sellers[j].order_status['completed_detail'].last_status_date.length>0){
                            this.lastStatusShow[this.order[i]['sellers'][j].id]['completed_date']=this.order[i]['sellers'][j].order_status['completed_detail'].last_status_date.split('-')[2].split(' ')[0] +
                            '/' + this.order[i]['sellers'][j].order_status['completed_detail'].last_status_date.split('-')[1] +
                            '/' + this.order[i]['sellers'][j].order_status['completed_detail'].last_status_date.split('-')[0];
                        }
                        else this.lastStatusShow[this.order[i]['sellers'][j].id]['completed_date']='-'

                        if (this.order[i]['status']!='OV'){
                            if (j==0) this.order[i]['sellers'][j]['sst']=false
                            else this.order[i]['sellers'][j]['sst']=true
                        }
                    }

                }
            }
        });
    }
    private receivedOrder(id){
        this.http.patch(apiDescriptor.url+'users/order/update/'+id,{}).subscribe(result2 => {
            if (result2.status == 200){
                this.setData();
            }
        });
    }
    private setOrder(val){
        this.limitOrder = val;
        this.setData();

    }

}
