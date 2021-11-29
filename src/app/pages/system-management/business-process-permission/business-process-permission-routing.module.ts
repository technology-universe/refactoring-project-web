import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { BusinessProcessPermissionComponent } from './business-process-permission.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: BusinessProcessPermissionComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BusinessProcessPermissionRoutingModule { }
