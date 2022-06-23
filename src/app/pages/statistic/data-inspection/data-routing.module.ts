import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { MainComponent } from './main/main.component';
import { ListComponent } from './list/list.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: MainComponent },
  { path: 'view', canActivate: [AuthGuard], component: MainComponent },
  { path: 'list', canActivate: [AuthGuard], component: ListComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DataInspectionRoutingModule { }
