import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RpaComponent } from './rpa.component';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { ScriptListComponent } from './script-list/script-list.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: ScriptListComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RpaRoutingModule {}
