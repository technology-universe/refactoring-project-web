import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { ObjClassManagementComponent } from './obj-class-management.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: ObjClassManagementComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ObjClassManagementRoutingModule { }
