import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { FieldConfigComponent } from './field-config.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: FieldConfigComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FieldConfigRoutingModule { }
