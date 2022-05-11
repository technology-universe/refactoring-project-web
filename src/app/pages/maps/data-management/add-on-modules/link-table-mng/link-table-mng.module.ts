import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { MapSharedModule } from '../../shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { LinkTableMngRoutingModule } from './link-table-mng-routing.module';
import { LinkTableMngComponent } from './link-table-mng.component';
import { CreateComponent } from './create/create.component';
import { SelectionOnMapComponent } from './create/selection-on-map/selection-on-map.component';
import { MapModalComponent } from './tools/map-modal/map-modal.component';
import { ImportExcelComponent } from './tools/import-excel/import-excel.component';
import { DetailModalComponent } from './tools/detail-modal/detail-modal.component';
import { ChildsComponent } from './childs/childs.component';
import { CreateChildComponent } from './childs/create-child/create-child.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { FillCoordinatesInputComponent } from './tools/fill-coordinates-input/fill-coordinates-input.component';
import { PetrolCategoryComponent } from './petrol-category/petrol-category.component';
import { CreatePetrolCategoryComponent } from './petrol-category/create-petrol-category/create-petrol-category.component';

@NgModule({
  declarations: [
    LinkTableMngComponent, 
    CreateComponent, 
    SelectionOnMapComponent, 
    MapModalComponent, 
    ImportExcelComponent, 
    DetailModalComponent, 
    ChildsComponent, 
    CreateChildComponent, 
    FillCoordinatesInputComponent, PetrolCategoryComponent, CreatePetrolCategoryComponent
  ],
  imports: [
    CommonModule,
    LinkTableMngRoutingModule,
    SharedModule,
    ReusedModule,
    MapSharedModule,
    AutoFormModule
  ],
  exports: [
    LinkTableMngComponent
  ]
})
export class LinkTableMngModule { }
