import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { Level1Component } from './level1/level1.component';
import { Level2Component } from './level2/level2.component';
import { Level3Component } from './level3/level3.component';

import { MainComponent } from './main/main.component';

const routes: Routes = [
  { path: '', redirectTo: 'province', pathMatch: 'full' },
  { path: ':id', canActivate: [AuthGuard], component: MainComponent },
  { path: 'province', canActivate: [AuthGuard], component: Level1Component },
  { path: 'district', canActivate: [AuthGuard], component: Level2Component },
  { path: 'ward', canActivate: [AuthGuard], component: Level3Component },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdministrativeUnitRoutingModule { }
