import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClipboardModule } from 'ngx-clipboard';
import { SharedModule } from '../../shared/shared.module';
import { ReusedModule } from '../../reused/reused.module';
import { GoogleKeyRoutingModule } from './google-key-routing.module';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';

@NgModule({
  declarations: [MainComponent, CreateComponent, DetailComponent],
  imports: [
    CommonModule,
    GoogleKeyRoutingModule,
    ClipboardModule,
    SharedModule,
    ReusedModule
  ]
})
export class GoogleKeyModule { }
