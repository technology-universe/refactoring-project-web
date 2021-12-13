import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TargetComponent } from './target.component';
import { AuthGuard } from '@core/guard/auth.guard';
import { TargetCategoryComponent } from './target-category.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: TargetCategoryComponent },
  { path: 'main', canActivate: [AuthGuard], component: TargetComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TargetRoutingModule { }
