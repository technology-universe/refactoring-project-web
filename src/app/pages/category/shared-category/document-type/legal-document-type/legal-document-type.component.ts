import { Component, Input, OnInit, SimpleChange } from '@angular/core';
import { Router } from '@angular/router';
import { LegalDocumentTypeService } from '../../../shared/services/legal-document-type-category.service';
import { LegalDocumentTypeModel } from '../../../shared/models/legal-document-type';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';

@Component({
  selector: 'app-legal-document-type',
  templateUrl: './legal-document-type.component.html',
  styleUrls: ['./legal-document-type.component.scss']
})
export class LegalDocumentTypeComponent implements OnInit {
  allLegalDocumentTypes: LegalDocumentTypeModel[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;

  sortBy: string = 'code';
  sortOrder: string = 'asc';
  searchKey: string = "";

  constructor(public authService: AuthService, private router: Router, 
      private legalDocumentTypeService: LegalDocumentTypeService, 
      public toast: ToastrService, private userPermService: UserPermissionService) { }

  ngOnInit(): void {
    this.loadData();
  }

  ngOnChanges(changes: SimpleChange) {
    this.loadData();
  }

  isAdmin() {
    return this.userPermService.isAdmin()
  }

  loadData() {
    try {
      this.legalDocumentTypeService.getAllLegalDocumentTypes(this.sortBy, this.sortOrder, this.searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allLegalDocumentTypes = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  search($event: any){
    this.searchKey = $event.search_string
    
    this.loadData()
  }
}
