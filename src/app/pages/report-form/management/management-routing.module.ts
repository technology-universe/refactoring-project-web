import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ManagementComponent } from './management.component';
import { AdminGuard } from '@app/core/guard/admin.guard';
import { CreateComponent } from './create/create.component';

const routes: Routes = [
  { path: '', canActivate: [AdminGuard], component: ManagementComponent },
  { path: 'create', canActivate:[AdminGuard], component: CreateComponent },
  // { path: 'update/:id', canActivate:[AuthGuard], component: CreateComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ManagementRoutingModule { }
