import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CriteriaConfigService } from '../../shared/services/criteria-config.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { CriteriaEvent, CriteriaModel } from '../../shared/models/criteria-config.model';
import { LayerListModel } from '@shared/models/layerlist.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
@Component({
  selector: 'criteria-selection',
  templateUrl: './criteria-selection.component.html',
  styleUrls: ['./criteria-selection.component.scss']
})
export class CriteriaSelectionComponent implements OnInit {
  @Output() onSelectedCriteria = new EventEmitter<CriteriaEvent>();
  selectedLayer: LayerListModel;
  listCriterias: CriteriaModel[] = [];
  selectedCriteria: CriteriaModel;
  selectedCriteriaId: string = "";
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "name";

  isShowLoading: boolean = false;
  constructor(public authService: AuthService, public toast: ToastrService, private criteriaConfigService: CriteriaConfigService, public translate: TranslateService) { }

  ngOnInit(): void {
  }

  subscribeFromMain(data: LayerListModel){
    this.selectedLayer = data;
    this.resetSelection();
    if (this.selectedLayer) this.loadData(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey, this.sort, this.sortBy)
  }

  loadData(objClass: string, objSubClass: string, searchKey: string, sort: string, sortBy: string){
    try {
      this.isShowLoading = true;
      this.criteriaConfigService.getListCriteriaByObjClass(objClass, objSubClass, searchKey, sort, sortBy).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listCriterias = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    if (this.selectedLayer) this.loadData(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey, this.sort, this.sortBy);
  }

  onSelect(criteria: CriteriaModel){
    this.selectedCriteria = criteria;
    this.selectedCriteriaId = criteria.id;
    //publish event
    let data = {
      criteria: this.selectedCriteria
    } as CriteriaEvent;
    this.onSelectedCriteria.emit(data);
  }

  resetSelection(){
    this.selectedCriteria = null;
    this.selectedCriteriaId = "";
  }
}
