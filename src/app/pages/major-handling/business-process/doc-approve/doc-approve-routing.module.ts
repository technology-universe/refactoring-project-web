import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DetailDocumentComponent } from '../../document-management/detail-document/detail-document.component';
import { DocApproveComponent } from './doc-approve.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: DocApproveComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailDocumentComponent},

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocApproveRoutingModule { }
