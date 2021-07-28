import { Component, Input, OnInit, SimpleChange } from '@angular/core';
import { Router } from '@angular/router';
import { LegalDocumentTypeService } from '../../../shared/services/legal-document-type-category.service';
import { LegalDocumentTypeModel } from '../../../shared/models/legal-document-type';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';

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

  sortBy: string = '';
  sortOrder: string = '';
  searchKey: string = "";

  constructor(private router: Router, private legalDocumentTypeService: LegalDocumentTypeService, public toast: ToastrService) { }

  ngOnInit(): void {
    this.loadData();
  }

  ngOnChanges(changes: SimpleChange) {
    this.searchData(this.sortOrder, this.sortBy, this.searchKey);
  }

  loadData() {
    try {
      this.legalDocumentTypeService.getAllLegalDocumentTypes().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allLegalDocumentTypes = result.data;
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
      this.legalDocumentTypeService.searchAllLegalDocumentTypes(sortBy, sortOrder, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allLegalDocumentTypes = result.data;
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
