import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecommendRoutingModule } from './recommend-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { RecommendComponent } from './recommend.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';

@NgModule({
  declarations: [RecommendComponent, CreateComponent, DetailComponent],
  imports: [
    CommonModule,
    RecommendRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    NgxDocViewerModule,
  ],
})
export class RecommendModule {}
