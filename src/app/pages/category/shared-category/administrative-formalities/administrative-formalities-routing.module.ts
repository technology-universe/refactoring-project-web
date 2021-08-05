import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { FormalityComponent } from './formality/formality.component';

import { MainComponent } from './main/main.component';
import { ProcedLevelComponent } from './proced-level/proced-level.component';
import { SectorComponent } from './sector/sector.component';

const routes: Routes = [
  { path: '', redirectTo: 'formality', pathMatch: 'full' },
  { path: ':id', canActivate: [AuthGuard], component: MainComponent },
  { path: 'formality', canActivate: [AuthGuard], component: FormalityComponent },
  { path: 'sector', canActivate: [AuthGuard], component: SectorComponent },
  { path: 'level', canActivate: [AuthGuard], component: ProcedLevelComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdministrativeFormalitiesRoutingModule { }
