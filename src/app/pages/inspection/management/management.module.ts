import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { ManagementRoutingModule } from "./management-routing.module";
import { ManagementComponent } from "./management.component";
import { CreateComponent } from "./create/create.component";
import { DetailComponent } from "./detail/detail.component";
import { FormComponent } from "./create/form/form.component";

import { SharedModule } from "@shared/shared.module";
import { ReusedModule } from "@reused/reused.module";
import { AutoFormModule } from "@reused/auto-form/auto-form.module";
import { SelectboxWSearchBusinessComponent } from "../reused/selectbox-w-search/selectbox-w-search.component";

@NgModule({
  declarations: [
    ManagementComponent,
    CreateComponent,
    DetailComponent,
    FormComponent,
    SelectboxWSearchBusinessComponent,
  ],
  imports: [
    CommonModule,
    ManagementRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
})
export class ManagementModule { }
