import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { PlanningComponent } from './planning.component';
import { CreateComponent } from './create/create.component';
import { AddDataComponent } from './add-data/add-data.component';
import { AddDataComponent as AddDataComponentBNH } from './add-data-bnh/add-data.component';
import { PlanningTimeComponent } from './planning-time/planning-time.component';
import { Report1Component } from './view-report/report1/report1.component';
import { Report2Component } from './view-report/report2/report2.component';
import { Report3Component } from './view-report/report3/report3.component';
import { Report4Component } from './view-report/report4/report4.component';
import { Report1FullComponent } from './view-report/report1/report1-full.component';
import { Report2FullComponent } from './view-report/report2/report2-full.component';
import { Report3FullComponent } from './view-report/report3/report3-full.component';
import { Report4FullComponent } from './view-report/report4/report4-full.component';
import { Report1FullComponent as Report1FullComponentBNH } from './view-report/report1-bnh/report1-full.component';
import { Report2FullComponent as Report2FullComponentBNH } from './view-report/report2-bnh/report2-full.component';
import { Report3FullComponent as Report3FullComponentBNH } from './view-report/report3-bnh/report3-full.component';
import { isBNH } from '@app/core/lib/check-province-code';
import { Report6FullComponent } from '@app/pages/indicators/planning/view-report/report6/report6-full.component';
import { Report6Component } from '@app/pages/indicators/planning/view-report/report6/report6.component';
import { Report7Component } from '@app/pages/indicators/planning/view-report/report7/report7.component';
import { Report7FullComponentBNH } from '@app/pages/indicators/planning/view-report/report7-bnh/report7-full.component';
import { Report7FullComponent } from '@app/pages/indicators/planning/view-report/report7/report7-full.component';
import { Report8Component } from '@app/pages/indicators/planning/view-report/report8/report8.component';
import { Report8FullComponentBNH } from '@app/pages/indicators/planning/view-report/report8-bnh/report8-full.component';
import { Report8FullComponent } from '@app/pages/indicators/planning/view-report/report8/report8-full.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: PlanningComponent },
      { path: 'create', component: CreateComponent },
      { path: 'update/:id', component: CreateComponent },
      {
        path: 'add-data/:id',
        component: isBNH ? AddDataComponentBNH : AddDataComponent,
      },
      { path: 'time/:id', component: PlanningTimeComponent },
      { path: 'view-report/report1', component: Report1Component },
      { path: 'view-report/report2', component: Report2Component },
      { path: 'view-report/report3', component: Report3Component },
      { path: 'view-report/report4', component: Report4Component },
      { path: 'view-report/report6', component: Report6Component },
      { path: 'view-report/report7', component: Report7Component },
      { path: 'view-report/report8', component: Report8Component },
      {
        path: 'view-report/report1full',
        component: isBNH ? Report1FullComponentBNH : Report1FullComponent,
      },
      {
        path: 'view-report/report2full',
        component: isBNH ? Report2FullComponentBNH : Report2FullComponent,
      },
      {
        path: 'view-report/report3full',
        component: isBNH ? Report3FullComponentBNH : Report3FullComponent,
      },
      { path: 'view-report/report4full', component: Report4FullComponent },
      { path: 'view-report/report6full', component: Report6FullComponent },
      {
        path: 'view-report/report7full',
        component: isBNH ? Report7FullComponentBNH : Report7FullComponent,
      },
      {
        path: 'view-report/report8full',
        component: isBNH ? Report8FullComponentBNH : Report8FullComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PlanningRoutingModule {}
