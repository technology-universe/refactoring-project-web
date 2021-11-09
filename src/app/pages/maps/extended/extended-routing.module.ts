import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ExtendedComponent } from './extended.component';
import { AuthGuard } from '@core/guard/auth.guard';
import { SelectionHeaderComponent } from './selection-header/selection-header.component'

const routes: Routes = [
  { path: '', canActivate:[AuthGuard], component: ExtendedComponent },
  { path: ':layerCode', canActivate:[AuthGuard], component: ExtendedComponent },
  { path: ':layerCode/update/:id', canActivate:[AuthGuard], component: SelectionHeaderComponent },
  { path: ':layerCode/create', canActivate:[AuthGuard], component: SelectionHeaderComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ExtendedRoutingModule { }
