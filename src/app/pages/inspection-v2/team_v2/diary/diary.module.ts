import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { DiaryComponent } from './diary.component';
import { DiaryRoutingModule } from './diary-routing.module';
import { CreateComponent } from './create/create.component';

@NgModule({
  declarations: [DiaryComponent, CreateComponent],
  imports: [
    CommonModule,
    DiaryRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule
  ]
})
export class DiaryModule { }
