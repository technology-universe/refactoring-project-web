import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EntGuard } from '@core/guard/enterprise.guard';
import { CreateReportComponent } from './subtable-main/create-report/create-report.component';
import { SubtableMainComponent } from './subtable-main/subtable-main.component';

const routes: Routes = [
  { path:'',  canActivate: [EntGuard], component: SubtableMainComponent },
  { path:'create',  canActivate: [EntGuard], component: CreateReportComponent }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SubtableRoutingModule { }
