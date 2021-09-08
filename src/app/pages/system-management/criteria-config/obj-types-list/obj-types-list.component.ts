import { Component, OnInit } from '@angular/core';
import { CriteriaConfigService } from '../../shared/services/criteria-config.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ObjTypeModel, CriteriaModel } from '../../shared/models/criteria-config.model';

@Component({
  selector: 'obj-types-list',
  templateUrl: './obj-types-list.component.html',
  styleUrls: ['./obj-types-list.component.scss']
})
export class ObjTypesListComponent implements OnInit {

  listObjType: ObjTypeModel[] = [];

  selectedCriteria: CriteriaModel;
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";

  constructor(public toast: ToastrService, private criteriaConfigService: CriteriaConfigService) { }

  ngOnInit(): void {
  }

  subscribeFromMain(data: CriteriaModel){
    this.selectedCriteria = data;
    if (this.selectedCriteria) this.loadData(this.selectedCriteria, this.searchKey, this.sort, this.sortBy)
  }

  loadData(data: CriteriaModel, searchKey: string, sort: string, sortBy: string){
    try {
      this.criteriaConfigService.getListObjTypeByUrl(data.apiURL, searchKey, sort, sortBy).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjType = result.data as ObjTypeModel[];
          console.log(this.listObjType)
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

}
