import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { CriteriaManagementRoutingModule } from './criteria-management-routing.module';
import { CriteriaManagementComponent } from './criteria-management.component';
import { CriteriaConfigComponent } from './criteria-config/criteria-config.component';
import { CreateComponent } from './create/create.component';
import { ProcedSectorSelectionComponent } from './proced-sector-selection/proced-sector-selection.component';
import { MainCriteriaSelectionComponent } from './main-criteria-selection/main-criteria-selection.component';
import { SubCriteriaListComponent } from './sub-criteria-list/sub-criteria-list.component';
import { AdmstrProcedSelectionModalComponent } from './admstr-proced-selection-modal/admstr-proced-selection-modal.component';
import { HeaderComponent } from './criteria-config/header/header.component';
import { TreeTableModule } from 'primeng/treetable';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [
    CriteriaManagementComponent,
    CriteriaConfigComponent,
    CreateComponent,
    ProcedSectorSelectionComponent,
    MainCriteriaSelectionComponent,
    SubCriteriaListComponent,
    AdmstrProcedSelectionModalComponent,
    HeaderComponent,
  ],
  imports: [
    CommonModule,
    CriteriaManagementRoutingModule,
    SharedModule,
    ReusedModule,
    TreeTableModule,
    DropdownModule,
  ],
})
export class CriteriaManagementModule {}
