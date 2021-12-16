import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { AdmstrProcedSectorModel, CriteriaEvent, CriteriaModel } from '../../shared/models/bp.model';
import { BPService } from '../../shared/services/bp.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { CreateComponent } from '../create/create.component';
import { SubCriteriaListComponent } from '../sub-criteria-list/sub-criteria-list.component';

@Component({
  selector: 'main-criteria-selection',
  templateUrl: './main-criteria-selection.component.html',
  styleUrls: ['./main-criteria-selection.component.scss']
})
export class MainCriteriaSelectionComponent implements OnInit {

  @Output() onSelectedCriteria = new EventEmitter<CriteriaEvent>();
  @ViewChild(SubCriteriaListComponent) _subCriteriaComponent;
  selectedProcedSector: AdmstrProcedSectorModel;
  listCriterias: CriteriaModel[] = [];
  selectedCriteria: CriteriaModel;
  selectedCriteriaId: string = "";
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  sortBy: string = "name"
  sortOrder: string = "asc";

  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  //update & create modal
  @ViewChild(CreateComponent) actionModal;
  
  isShowLoading: boolean = false;
  constructor(public authService: AuthService, public toast: ToastrService, 
    private bpService: BPService, private translate: TranslateService) { }

  ngOnInit(): void {
  }

  subscribeFromProcedSector(data: AdmstrProcedSectorModel) {
    this.selectedProcedSector = data;
    this.resetSelection();
    if (this.selectedProcedSector) this.loadData(this.searchKey, this.selectedProcedSector.id, "")
  }

  loadData(searchKey: string, procedSectorId: string, parentId: string){
    try {
      this.isShowLoading = true;
      this.bpService.listCriterias(this.sortBy, this.sortOrder, searchKey, procedSectorId, parentId).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listCriterias = result.data.filter(c => c.parent == null)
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
    if (this.selectedProcedSector) this.loadData(this.searchKey, this.selectedProcedSector.id, "")
  }

  onSelect(criteria: CriteriaModel){
    this.selectedCriteria = criteria;
    this.selectedCriteriaId = criteria.id;
    let data = {
      criteria: this.selectedCriteria
    } as CriteriaEvent;
    this.onSelectedCriteria.emit(data);
  }

  resetSelection(){
    this.selectedCriteria = null;
    this.selectedCriteriaId = "";
  }

  openCreateModal(){
    this.actionModal.open({
      procedSectorId: this.selectedProcedSector.id,
      actionType: "create",
      criteria: this.selectedCriteria,
      parentCriteria: null
    });
  }

  openUpdateModal(id: string){
    this.actionModal.open({
      id: id,
      procedSectorId: this.selectedProcedSector.id,
      actionType: "update",
      parentCriteria: null
    });
  }

  openDeleteModal(id: string){
    this.title = "busi-proc-criteria-delete-title";
    this.subTitle = "busi-proc-criteria-delete-subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  delete($event){
    let id = $event;
    try {
      this.bpService.deleteCriteria(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("busi-proc-criteria-delete-success"));
          this.deleteModal.close();
          this.loadData(this.searchKey, this.selectedProcedSector.id, "")
          this.onSelectedCriteria.emit(null);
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

  onActionCompleted(){
    this.loadData(this.searchKey, this.selectedProcedSector.id, "")
  }
}