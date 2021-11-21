import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DetailComponent } from '../../document-management/detail/detail.component';
import { DocAssignComponent } from './doc-assign.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: DocAssignComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocAssignRoutingModule { }
