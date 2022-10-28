import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { CreateDocumentToolComponent } from './create-document-tool.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: CreateDocumentToolComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CreateDocumentToolRoutingModule { }
