import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { SampleRoutingModule } from './sample-routing.module';
import { MainComponent } from './main/main.component';
import { SampleDetailComponent } from './sample-detail/sample-detail.component';
import { SampleSaveModalComponent } from './sample-save-modal/sample-save-modal.component';


@NgModule({
  declarations: [MainComponent, SampleDetailComponent, SampleSaveModalComponent],
  imports: [
    CommonModule,
    SampleRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class SampleModule { }
