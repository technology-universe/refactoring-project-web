import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';
import { UtilsModule } from '../shared/utils/utils.module';

import { PlanningRoutingModule } from './planning-routing.module';

import { PlanningComponent } from './planning.component';
import { CreateComponent } from './create/create.component';
import { AddDataComponent } from './add-data/add-data.component';
import { AddDataComponent as AddDataComponentBNH } from './add-data-bnh/add-data.component';
import { TargetCreateModalComponent } from './target-create-modal/target-create-modal.component';
import { PlanningSelectModalComponent } from './planning-select-modal/planning-select-modal.component';
import { PlanningForecastModalComponent } from './planning-forecast-modal/planning-forecast-modal.component';
import { PlanningTimeComponent } from './planning-time/planning-time.component';
import { Report1Component } from './view-report/report1/report1.component';
import { Report2Component } from './view-report/report2/report2.component';
import { Report3Component } from './view-report/report3/report3.component';
import { Report4Component } from './view-report/report4/report4.component';
import { Report1FullComponent } from './view-report/report1/report1-full.component';
import { Report2FullComponent } from './view-report/report2/report2-full.component';
import { Report3FullComponent } from './view-report/report3/report3-full.component';
import { Report4FullComponent } from './view-report/report4/report4-full.component';
import { Report1Component as Report1ComponentBNH } from './view-report/report1-bnh/report1.component';
import { Report2Component as Report2ComponentBNH } from './view-report/report2-bnh/report2.component';
import { Report3Component as Report3ComponentBNH } from './view-report/report3-bnh/report3.component';
import { Report1FullComponent as Report1FullComponentBNH } from './view-report/report1-bnh/report1-full.component';
import { Report2FullComponent as Report2FullComponentBNH } from './view-report/report2-bnh/report2-full.component';
import { Report3FullComponent as Report3FullComponentBNH } from './view-report/report3-bnh/report3-full.component';
import { InputTextModule } from 'primeng/inputtext';
import { Report6FullComponent } from '@app/pages/indicators/planning/view-report/report6/report6-full.component';
import { Report6Component } from '@app/pages/indicators/planning/view-report/report6/report6.component';
import { Report7FullComponentBNH } from '@app/pages/indicators/planning/view-report/report7-bnh/report7-full.component';
import { Report7ComponentBNH } from '@app/pages/indicators/planning/view-report/report7-bnh/report7.component';
import { Report7FullComponent } from '@app/pages/indicators/planning/view-report/report7/report7-full.component';
import { Report7Component } from '@app/pages/indicators/planning/view-report/report7/report7.component';
import { Report8Component } from '@app/pages/indicators/planning/view-report/report8/report8.component';
import { Report8FullComponent } from '@app/pages/indicators/planning/view-report/report8/report8-full.component';
import { Report8ComponentBNH } from '@app/pages/indicators/planning/view-report/report8-bnh/report8.component';
import { Report8FullComponentBNH } from '@app/pages/indicators/planning/view-report/report8-bnh/report8-full.component';
import { AutoFormDynamicModule } from '@app/reused/auto-form-dynamic/auto-form.module';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [
    PlanningComponent,
    CreateComponent,
    AddDataComponent,
    AddDataComponentBNH,
    TargetCreateModalComponent,
    PlanningSelectModalComponent,
    PlanningForecastModalComponent,
    PlanningTimeComponent,
    Report1Component,
    Report2Component,
    Report3Component,
    Report4Component,
    Report6Component,
    Report7Component,
    Report8Component,
    Report1FullComponent,
    Report2FullComponent,
    Report3FullComponent,
    Report4FullComponent,
    Report6FullComponent,
    Report7FullComponent,
    Report8FullComponent,
    Report1ComponentBNH,
    Report2ComponentBNH,
    Report3ComponentBNH,
    Report7ComponentBNH,
    Report8ComponentBNH,
    Report1FullComponentBNH,
    Report2FullComponentBNH,
    Report3FullComponentBNH,
    Report7FullComponentBNH,
    Report8FullComponentBNH,
  ],
  imports: [
    CommonModule,
    PlanningRoutingModule,
    SharedModule,
    ReusedModule,
    InputTextModule,
    AutoFormDynamicModule,
    TreeModule,
    TreeTableModule,
    UtilsModule,
    DropdownModule,
  ],
})
export class PlanningModule {}
