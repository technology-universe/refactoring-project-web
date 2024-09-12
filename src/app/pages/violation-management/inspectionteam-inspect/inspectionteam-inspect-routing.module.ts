import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { InspectionteamInspectComponent } from './inspectionteam-inspect.component';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';

const routes: Routes = [{ path: '', canActivate:[AuthGuard], component: InspectionteamInspectComponent },
  { path: 'create', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'detail/:id', canActivate:[AuthGuard], component: DetailComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class InspectionteamInspectRoutingModule { }
