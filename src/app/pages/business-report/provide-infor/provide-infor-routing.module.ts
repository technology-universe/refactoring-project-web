import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProvideInforComponent } from './provide-infor.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: ProvideInforComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProvideInforRoutingModule { }
