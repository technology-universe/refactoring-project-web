import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { CarouselModule } from 'ngx-bootstrap/carousel';
import { ScrollToModule } from '@nicky-lenaers/ngx-scroll-to';
import { ScrollSpyModule, ScrollSpyService } from 'ng-spy';

import { LandingPageRoutingModule } from './landing-page-routing.module';
import { LandingPageComponent } from './landing-page.component';
import { NgImageSliderModule } from 'ng-image-slider';
import { AboutComponent } from './about/about.component';
import { ReportComponent } from './feature/report/report.component';
import { BarChartComponent } from './feature/report/bar-chart/bar-chart.component';
import { CircleChartComponent } from './feature/report/circle-chart/circle-chart.component';
import { ScannerComponent } from './feature/scanner/scanner.component';
import { CustomerComponent } from './customer/customer.component';
import { RoadmapComponent } from './roadmap/roadmap.component';
import { ContactComponent } from './contact/contact.component';
import { GalleryComponent } from './gallery/gallery.component';
import { ButtonGroupComponent } from './home/button-group/button-group.component';
import { HomeComponent } from './home/home.component';
import { MapComponent } from './feature/map/map.component';
import { NavbarComponent } from './navbar/navbar.component';
import { FooterComponent } from './footer/footer.component';
import { FeatureComponent } from './feature/feature.component';

@NgModule({
  declarations: [
    LandingPageComponent,
    HomeComponent,
    AboutComponent,
    ReportComponent,
    BarChartComponent,
    CircleChartComponent,
    GalleryComponent,
    MapComponent,
    ScannerComponent,
    CustomerComponent,
    RoadmapComponent,
    ButtonGroupComponent,
    ContactComponent,
    NavbarComponent,
    FooterComponent,
    FeatureComponent,
  ],
  imports: [
    CommonModule,
    ScrollToModule.forRoot(),
    CarouselModule.forRoot(),
    NgImageSliderModule,
    LandingPageRoutingModule,
    ScrollSpyModule,
  ],
  providers: [ScrollSpyService],
})
export class LandingPageModule {}
