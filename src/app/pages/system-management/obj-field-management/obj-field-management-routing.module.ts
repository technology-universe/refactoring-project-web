import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { ObjFieldManagementComponent } from './obj-field-management.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: ObjFieldManagementComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ObjFieldManagementRoutingModule { }
