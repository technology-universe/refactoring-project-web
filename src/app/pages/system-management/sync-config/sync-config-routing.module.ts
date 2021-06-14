import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { SyncConfigComponent } from './sync-config.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: SyncConfigComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SyncConfigRoutingModule { }
