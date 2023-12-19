import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DetailDocumentComponent } from '../../document-management/detail-document/detail-document.component';
import { DocAssignComponent } from './doc-assign.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: DocAssignComponent },
      { path: ':id/:id2', component: DetailDocumentComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DocAssignRoutingModule {}
