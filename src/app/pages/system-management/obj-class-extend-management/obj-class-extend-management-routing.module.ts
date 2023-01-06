import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { ObjClassExtendManagementComponent } from './obj-class-extend-management.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: ObjClassExtendManagementComponent },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ObjClassExtendManagementRoutingModule { }