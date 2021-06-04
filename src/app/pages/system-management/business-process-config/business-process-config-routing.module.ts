import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { BusinessProcessConfigComponent } from './business-process-config.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: BusinessProcessConfigComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BusinessProcessConfigRoutingModule { }
