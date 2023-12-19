import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DetailDocumentComponent } from '../../document-management/detail-document/detail-document.component';
import { DocHandleComponent } from './doc-handle.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: DocHandleComponent },
      { path: ':id/:id2', component: DetailDocumentComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DocHandleRoutingModule {}
