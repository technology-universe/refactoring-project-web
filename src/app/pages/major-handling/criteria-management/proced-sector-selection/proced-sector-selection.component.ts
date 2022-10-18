import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { AdmstrProcedSectorModel, ProcedSectorEvent } from '../../shared/models/bp.model';
import { BPService } from '@app/pages/system-management/business-process-config/shared/services/bp.service';
import { AdmstrProcedSelectionModalComponent } from '../admstr-proced-selection-modal/admstr-proced-selection-modal.component';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'proced-sector-selection',
  templateUrl: './proced-sector-selection.component.html',
  styleUrls: ['./proced-sector-selection.component.scss']
})
export class ProcedSectorSelectionComponent implements OnInit {

  @Output() onSelectedProcedSector = new EventEmitter<ProcedSectorEvent>();
  @ViewChild(AdmstrProcedSelectionModalComponent) _selectionModal
  listProcedSectors: AdmstrProcedSectorModel[] = [];
  
  selectedProcedSectorId: string = "";
  selectedProcedSector: AdmstrProcedSectorModel;
  selectedCriteria: string = "";

  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "name";

  isShowLoading: boolean = false;

  constructor(private authService: AuthService, 
    public routerService: Router,
    public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, private basicService: BasicService, 
    private bpService: BPService, private translate: TranslateService) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.page = data.page ? data.page : 1;
    })
  }

  ngOnInit(): void {
    this.loadData(this.searchKey);
  }

  changeUrl(){
    // let currentUrl = window.location.pathname;
    // let data = [{
    //   key: "searchKey",
    //   value: this.searchKey
    // },{
    //   key: "page",
    //   value: this.page
    // }] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

    this.routerService.navigate(
      [],  // Remain on current route
      {
      relativeTo: this.activatedRoute,
      queryParams: {
        page: this.page,
        searchKey: this.searchKey
      },
      queryParamsHandling: 'merge'  // Merge new params with existing params
      })
  }

  checkActiveProcedSector(layer: AdmstrProcedSectorModel) {
    if (this.selectedProcedSector) {
      if (this.selectedProcedSector.code == layer.code) return true;
      else return false;
    } else return false;
  }

  loadData(searchKey: string){
    this.isShowLoading = true;
    this.bpService.listAdmstrProcedSectors(searchKey).subscribe(rs => {
      let result = rs as ApiReturnModel;
      this.isShowLoading = false;
      if (result.code == 0) {
        this.listProcedSectors = result.data as AdmstrProcedSectorModel[];
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
    this.changeUrl();
  }

  changePage($event) {
    this.page = $event as number;
    this.changeUrl();
  }

  onSelect(procedSector: AdmstrProcedSectorModel){
    this.selectedProcedSector = procedSector;
    this.selectedProcedSectorId = procedSector.id;
    this.changeUrl();
    let data = {
      procedSector: this.selectedProcedSector
    } as ProcedSectorEvent;
    this.onSelectedProcedSector.emit(data);
  }

  onSelectionConfigModal(){
    this._selectionModal.open({
      admstrProcedSector: this.selectedProcedSector
    })
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.changeUrl();
    this.loadData(this.searchKey);
  }

  openSelectionModal(selectedProcedSector: AdmstrProcedSectorModel) {
    this._selectionModal.open({
      admstrProcedSector: selectedProcedSector
    })
  }
}
