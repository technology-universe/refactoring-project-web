import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DocApproveComponent } from './doc-approve.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: DocApproveComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocApproveRoutingModule { }
