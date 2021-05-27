import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { MainComponent } from './main/main.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: MainComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProfileLicenseRoutingModule { }
