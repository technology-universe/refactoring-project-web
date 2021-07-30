import { Component, Input, OnInit, SimpleChange } from '@angular/core';
import { Router } from '@angular/router';
import { AdministrativeDocumentTypeService } from '../../../shared/services/administrative-document-type-category.service';
import { AdministrativeDocumentTypeModel } from '../../../shared/models/administrative-document-type';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-administrative-document-type',
  templateUrl: './administrative-document-type.component.html',
  styleUrls: ['./administrative-document-type.component.scss']
})
export class AdministrativeDocumentTypeComponent implements OnInit {
  allAdministrativeDocumentTypes: AdministrativeDocumentTypeModel[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;

  sortBy: string = '';
  sortOrder: string = '';
  searchKey: string = "";

  constructor(private router: Router, private administrativeDocumentTypeService: AdministrativeDocumentTypeService, public toast: ToastrService) { }

  ngOnInit(): void {
    this.loadData();
  }

  ngOnChanges(changes: SimpleChange) {
    this.searchData(this.sortOrder, this.sortBy, this.searchKey);
  }

  loadData() {
    try {
      this.administrativeDocumentTypeService.getAllAdministrativeDocumentTypes().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allAdministrativeDocumentTypes = result.data;
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  searchData(sortOrder: string, sortBy: string, searchKey: string) {
    try {
      this.administrativeDocumentTypeService.searchAdministrativeDocumentTypes(sortBy, sortOrder, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allAdministrativeDocumentTypes = result.data;
        } else {
          this.toast.error(result.message);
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
    this.searchData(this.sortOrder, this.sortBy, this.searchKey)
  }
}
