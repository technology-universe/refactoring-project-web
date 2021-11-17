import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DocReturnComponent } from './doc-return.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: DocReturnComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocReturnRoutingModule { }
