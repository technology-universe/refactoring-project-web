import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TargetComponent } from './target.component';
import { AuthGuard } from '@core/guard/auth.guard';
import { TargetCreateComponent } from './target-create/target-create.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: TargetComponent },
  { path: 'create', canActivate: [AuthGuard], component: TargetCreateComponent },
  { path: 'update/:id', canActivate: [AuthGuard], component: TargetCreateComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TargetRoutingModule { }
