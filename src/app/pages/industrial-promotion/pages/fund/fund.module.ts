import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FundRoutingModule } from './fund-routing.module';
import { FundComponent } from './fund.component';
import { ListComponent } from './list/list.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { AccordionModule } from 'primeng/accordion';
import { TabViewModule } from 'primeng/tabview';
import { DividerModule } from 'primeng/divider';
import { DropdownModule } from 'primeng/dropdown';
import { FieldsetModule } from 'primeng/fieldset';

@NgModule({
  declarations: [
    FundComponent,
    ListComponent,
    CreateComponent,
    DetailComponent,
  ],
  imports: [
    CommonModule,
    FundRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    AccordionModule,
    TabViewModule,
    DividerModule,
    DropdownModule,
    FieldsetModule,
  ],
})
export class FundModule {}
