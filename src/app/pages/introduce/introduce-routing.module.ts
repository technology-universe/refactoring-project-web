import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { IntroduceComponent } from './introduce.component';
import { AuthGuard } from '@app/core/guard/auth.guard';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: IntroduceComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class IntroduceRoutingModule {}
