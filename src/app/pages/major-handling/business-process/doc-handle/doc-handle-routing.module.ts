import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DocHandleComponent } from './doc-handle.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: DocHandleComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocHandleRoutingModule { }
