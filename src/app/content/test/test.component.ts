import { Component, OnInit, OnDestroy, ViewContainerRef } from '@angular/core';
import { defaultLang, apiDescriptor } from '../../globals';
import { HttpClient } from '../../../services/http-client';
import { Router, ActivatedRoute, Params } from '@angular/router';
import { AuthService } from '../../../services/auth';

@Component({
    selector: 'test',
    template: require('./test.view.html'),
})
export class TestComponent implements OnInit, OnDestroy {
    imageChangedEvent: any = '';
    croppedImage: any = '';

    public ngOnInit() {

    }

    fileChangeEvent(event: any): void {
        this.imageChangedEvent = event;
    }
    imageCropped(image: string) {
        this.croppedImage = image;
        // console.log(this.croppedImage);
    }

    ngOnDestroy() {
          // unsubscribe to ensure no memory leaks
          // this.subscription.unsubscribe();
    }
    
}
