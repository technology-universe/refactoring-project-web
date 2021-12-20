import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { DigitizedRecordsComponent } from './digitized-records.component';
import { EditDigitizedRecordsComponent } from './edit-digitized-records/edit-digitized-records.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard], component: DigitizedRecordsComponent
  },
  {
    path: ':id',
    canActivate: [AuthGuard], component: EditDigitizedRecordsComponent 
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DigitizedRecordsRoutingModule { }