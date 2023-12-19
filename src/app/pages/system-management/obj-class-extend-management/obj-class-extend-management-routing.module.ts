import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { ObjClassExtendManagementComponent } from './obj-class-extend-management.component';
import { ObjFieldConfigComponent } from './obj-field-config/obj-field-config.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: ObjClassExtendManagementComponent },
      { path: 'detail/:id', component: ObjFieldConfigComponent },
    ],
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ObjClassExtendManagementRoutingModule {}
