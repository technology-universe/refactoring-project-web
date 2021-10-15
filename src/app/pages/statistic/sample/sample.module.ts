import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { SampleRoutingModule } from './sample-routing.module';
import { MainComponent } from './main/main.component';
import { SampleDetailComponent } from './sample-detail/sample-detail.component';
import { SampleSaveModalComponent } from './sample-save-modal/sample-save-modal.component';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { ViewSampleComponent } from './view-sample/view-sample.component';


@NgModule({
  declarations: [MainComponent, SampleDetailComponent, SampleSaveModalComponent, ViewSampleComponent],
  imports: [
    CommonModule,
    SampleRoutingModule,
    SharedModule,
    ReusedModule,
    NgxDocViewerModule
  ]
})
export class SampleModule { }
