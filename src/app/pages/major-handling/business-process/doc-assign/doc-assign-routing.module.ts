import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DocAssignComponent } from './doc-assign.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: DocAssignComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocAssignRoutingModule { }
