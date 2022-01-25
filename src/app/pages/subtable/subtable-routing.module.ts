import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { SubtableMainComponent } from './subtable-main/subtable-main.component';

const routes: Routes = [
  {
    path:'',
    canActivate:[AuthGuard],
    component: SubtableMainComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SubtableRoutingModule { }
