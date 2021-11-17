import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DocCheckComponent } from './doc-check.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: DocCheckComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocCheckRoutingModule { }
