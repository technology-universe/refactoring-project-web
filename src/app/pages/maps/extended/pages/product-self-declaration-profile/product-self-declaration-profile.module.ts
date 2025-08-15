import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductSelfDeclarationProfileRoutingModule } from './product-self-declaration-profile-routing.module';
import { ProductSelfDeclarationProfileComponent } from './product-self-declaration-profile.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { AutoFormDynamicModule } from '@app/reused/auto-form-dynamic/auto-form.module';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { TooltipModule } from 'primeng/tooltip';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [
    ProductSelfDeclarationProfileComponent,
    DetailComponent,
    CreateComponent,
  ],
  imports: [
    CommonModule,
    ProductSelfDeclarationProfileRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormDynamicModule,
    TableModule,
    InputTextModule,
    ButtonModule,
    RippleModule,
    TooltipModule,
    DropdownModule,
  ],
})
export class ProductSelfDeclarationProfileModule {}
