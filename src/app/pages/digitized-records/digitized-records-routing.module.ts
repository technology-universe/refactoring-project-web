import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { CreateDigitizedRecordComponent } from './create-digitized-record/create-digitized-record.component';
import { DetailRecordsComponent } from './detail-records/detail-records.component';
import { DigitizedRecordsComponent } from './digitized-records.component';
import { EditDigitizedRecordsComponent } from './edit-digitized-records/edit-digitized-records.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard], component: DigitizedRecordsComponent
  },
  {
    path: 'create',
    canActivate: [AuthGuard], component: CreateDigitizedRecordComponent 
  },
  {
    path: 'edit/:id',
    canActivate: [AuthGuard], component: EditDigitizedRecordsComponent 
  },
  {
    // path: 'detail/:id',
    path: 'detail',

    canActivate: [AuthGuard], component: DetailRecordsComponent 
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DigitizedRecordsRoutingModule { }