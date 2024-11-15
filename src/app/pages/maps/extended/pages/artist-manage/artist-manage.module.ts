import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ArtistManageRoutingModule } from './artist-manage-routing.module';
import { ArtistManageComponent } from './artist-manage.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [ArtistManageComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    ArtistManageRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
})
export class ArtistManageModule {}
