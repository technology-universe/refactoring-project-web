import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { GenderCategoryRoutingModule } from './gender-category.module-route';
import { MainComponent } from './main/main.component';



@NgModule({
  declarations: [MainComponent],
  imports: [
    CommonModule,
    TranslateModule,
    NgbModule,
    GenderCategoryRoutingModule
  ]
})
export class GenderCategoryModule { }
