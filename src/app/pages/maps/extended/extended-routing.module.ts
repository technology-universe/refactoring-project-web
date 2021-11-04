import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ExtendedComponent } from './extended.component';
import { AuthGuard } from '@core/guard/auth.guard';
import { SelectionHeaderComponent } from './selection-header/selection-header.component'

const routes: Routes = [
  { path: '', canActivate:[AuthGuard], component: ExtendedComponent },
  { path: 'inspection/detail/:id', canActivate:[AuthGuard], component: SelectionHeaderComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ExtendedRoutingModule { }
