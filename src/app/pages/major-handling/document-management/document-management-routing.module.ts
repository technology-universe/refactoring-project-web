import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DetailDocumentComponent } from './detail-document/detail-document.component';
import { DocumentManagementComponent } from './document-management.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: DocumentManagementComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailDocumentComponent},

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DocumentManagementRoutingModule { }
