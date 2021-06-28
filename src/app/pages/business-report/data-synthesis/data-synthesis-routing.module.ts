import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DataSynthesisComponent } from './data-synthesis.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: DataSynthesisComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DataSynthesisRoutingModule { }
