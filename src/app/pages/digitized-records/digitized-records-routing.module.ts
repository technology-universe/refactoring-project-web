import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { DetailRecordsComponent } from './detail-records/detail-records.component';
import { DigitizedRecordsComponent } from './digitized-records.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard], component: DigitizedRecordsComponent
  },
  {
    path: ':id',
    canActivate: [AuthGuard], component: DetailRecordsComponent 
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DigitizedRecordsRoutingModule { }