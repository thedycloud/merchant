import {
    Component,
    OnInit,
} from '@angular/core';
import { defaultLang,apiDescriptor } from '../../../../globals';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '../../../../../services/http-client';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../../../services/auth';

declare var require:(any);

@Component({
    selector: 'whizliz-point',
    template: require('./whizliz-point.view.html')
})
export class WhizlizPointComponent implements OnInit {
    ngOnInit(){

    }
}
