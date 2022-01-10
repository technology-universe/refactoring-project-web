import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, KeyValueModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { FilterPlanModel, SelectionYearModel } from '../../shared/models/plan.model';
import { BPService } from '@app/pages/system-management/business-process-config/shared/services/bp.service';
import { AdmstrProcedSectorModel } from '@app/pages/system-management/business-process-config/shared/models/bp.model';

@Component({
  selector: 'filter-modal',
  templateUrl: './filter-modal.component.html',
  styleUrls: ['./filter-modal.component.scss']
})
export class FilterModalComponent implements OnInit {

  @Output() onFilter = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('filterInspPlanModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  filterData: FilterPlanModel = new FilterPlanModel;
  
  yearsList: SelectionYearModel[] = [];
  fieldsList: AdmstrProcedSectorModel[] = [];

  selectedField: KeyValueModel = new KeyValueModel;
  selectedYear: string = "";

  constructor(public authService: AuthService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal, private bpService: BPService) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  ngOnInit(): void {
    this.loadFields();
    this.loadYears();
  }

  clickLink(){
    this.filterData = {
      year: this.selectedYear,
      fieldCode: this.selectedField.value
    }
    this.onFilter.emit(this.filterData);
  }

  open(filterData: FilterPlanModel) {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    this.filterData = filterData;
    this.setFilterData(this.filterData);
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return  `with: ${reason}`;
    }
  }

  close(){
    this.modalReference.close();
  }

  setFilterData(filterData: FilterPlanModel){
    this.selectedField = {
      key: "code",
      value: filterData.fieldCode ? filterData.fieldCode : ""
    };
    this.selectedYear = filterData.year ? filterData.year : "";
  }

  onSelectField($event){
    let data = $event.data as AdmstrProcedSectorModel
    this.selectedField = {
      key: "code",
      value: data.code
    };
  }

  onChangeYear($event){
    this.selectedYear = $event.id;
  }

  loadFields(){
    this.bpService.listAdmstrProcedSectors("").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.fieldsList = result.data;
        let data = {
          code: "",
          name: this.translate.instant("inspection-plan-selectbox_field_title"),
          lgspId: "",
          syncStatus: "",
          syncDate: "",
          id: ""
        } as AdmstrProcedSectorModel;
        this.fieldsList.unshift(data);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadYears(){
    let date = new Date;
    this.yearsList = [];
    let currentYear = date.getFullYear();
    for (let i = 0; i < 5; i++) {
      let year =currentYear - i;
      let data = {
        name: year + "",
        id: year + ""
      } as SelectionYearModel;
      this.yearsList.push(data);
    }
  }
}
