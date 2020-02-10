import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './header';
import { FooterComponent } from './footer';
import { BannerComponent } from './banner';
import { BrandComponent } from './brand';
import { MediaComponent } from './media';
import { PromoComponent } from './promo';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { InstagramFeedComponent } from './instagram-feed';
import { FormsModule } from '@angular/forms';

@NgModule({
    imports: [
        CommonModule,
        RouterModule,
        FormsModule
     ],
    declarations: [
        HeaderComponent,
        FooterComponent,
        BannerComponent,
        BrandComponent,
        MediaComponent,
        PromoComponent,
        InstagramFeedComponent
    ],
    exports: [
        HeaderComponent,
        FooterComponent,
        BannerComponent,
        BrandComponent,
        MediaComponent,
        PromoComponent,
        InstagramFeedComponent
    ]
})
export class SharedModule {}