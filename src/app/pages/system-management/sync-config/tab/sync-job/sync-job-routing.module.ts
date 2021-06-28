import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { JobCreateComponent } from './job-create/job-create.component';
import { JobDetailComponent } from './job-detail/job-detail.component';


const routes: Routes = [
  { path: 'job/create', canActivate: [AuthGuard], component: JobCreateComponent },
  { path: 'job/detail/:id', canActivate: [AuthGuard], component: JobDetailComponent },
  { path: 'job/update/:id', canActivate: [AuthGuard], component: JobCreateComponent},
];
  
  @NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
  })
  export class SyncJobRoutingModule { }
  