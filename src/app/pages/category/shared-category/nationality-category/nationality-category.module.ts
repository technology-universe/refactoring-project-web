import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NationalityCategoryRoutingModule } from './nationality-category.module-route';
import { MainComponent } from './main/main.component';
import { TranslateModule } from '@ngx-translate/core';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
  declarations: [MainComponent],
  imports: [
    CommonModule,
    TranslateModule,
    NgbModule,
    NationalityCategoryRoutingModule
  ]
})
export class NationalityCategoryModule { }
