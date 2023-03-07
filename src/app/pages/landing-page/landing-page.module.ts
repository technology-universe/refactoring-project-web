import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { CarouselModule } from 'ngx-bootstrap/carousel';
import { ScrollToModule } from '@nicky-lenaers/ngx-scroll-to';

import { LandingPageRoutingModule } from './landing-page-routing.module';
import { LandingPageComponent } from './landing-page.component';
import { NgImageSliderModule } from 'ng-image-slider';
import { ImageSliderComponent } from './image-slider/image-slider.component';
import { AboutComponent } from './about/about.component';
import { ProgressComponent } from './progress/progress.component';
import { ReportComponent } from './report/report.component';
import { BarChartComponent } from './report/bar-chart/bar-chart.component';
import { CircleChartComponent } from './report/circle-chart/circle-chart.component';
import { SharingComponent } from './sharing/sharing.component';
import { SurveyComponent } from './survey/survey.component';
import { ScannerComponent } from './scanner/scanner.component';
import { TableComponent } from './scanner/table/table.component';
import { CustomerComponent } from './customer/customer.component';
import { RoadmapComponent } from './roadmap/roadmap.component';
import { ButtonGroupComponent } from './image-slider/button-group/button-group.component';
import { ContactComponent } from './contact/contact.component';
import { SharedModule } from '@app/shared/shared.module';

@NgModule({
  declarations: [
    LandingPageComponent,
    ImageSliderComponent,
    AboutComponent,
    ProgressComponent,
    ReportComponent,
    BarChartComponent,
    CircleChartComponent,
    SharingComponent,
    SurveyComponent,
    ScannerComponent,
    TableComponent,
    CustomerComponent,
    RoadmapComponent,
    ButtonGroupComponent,
    ContactComponent,
  ],
  imports: [
    CommonModule,
    ScrollToModule.forRoot(),
    CarouselModule.forRoot(),
    NgImageSliderModule,
    LandingPageRoutingModule,
    SharedModule
  ],
})
export class LandingPageModule {}
