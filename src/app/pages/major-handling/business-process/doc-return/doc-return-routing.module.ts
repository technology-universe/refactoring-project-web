import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DetailDocumentComponent } from '../../document-management/detail-document/detail-document.component';
import { DocReturnComponent } from './doc-return.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: DocReturnComponent },
  { path: ':id/:id2', canActivate: [AuthGuard], component: DetailDocumentComponent},

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocReturnRoutingModule { }
