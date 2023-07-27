import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReusedModule } from '@app/reused/reused.module';
import { DigitizedRecordsRoutingModule } from './digitized-records-routing.module';
import { TranslateModule } from '@ngx-translate/core';
import { DigitizedRecordsComponent } from './digitized-records.component';
// import { DetailRecordsComponent } from './detail-records/detail-records.component';
import { ViewRecordComponent } from './reused/view-record/view-record.component';
import { SharedModule } from '@app/shared/shared.module';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { EditDigitizedRecordsComponent } from './edit-digitized-records/edit-digitized-records.component';
import { CreateDigitizedRecordComponent } from './create-digitized-record/create-digitized-record.component';
import { ModalChangeUrlComponent } from './reused/modal-change-url/modal-change-url.component';
import { DetailRecordsComponent } from './detail-records/detail-records.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [
    DigitizedRecordsComponent,
    DetailRecordsComponent,
    ViewRecordComponent,
    EditDigitizedRecordsComponent,
    CreateDigitizedRecordComponent,
    ModalChangeUrlComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    DigitizedRecordsRoutingModule,
    TranslateModule.forChild(),
    NgxDocViewerModule,
  ],
})
export class DigitizedRecordsModule {}
