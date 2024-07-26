import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { CompositeComponent } from '@app/pages/receiving-citizens/composite/composite.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: CompositeComponent,
},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CompositeRoutingModule { }
