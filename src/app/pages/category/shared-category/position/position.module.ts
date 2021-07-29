import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';



@NgModule({
  declarations: [MainComponent, CreateComponent],
  imports: [
    CommonModule
  ]
})
export class PositionModule { }
