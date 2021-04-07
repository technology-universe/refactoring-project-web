import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

import { BackupDataComponent } from './backup-data.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: BackupDataComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BackupDataRoutingModule { }
