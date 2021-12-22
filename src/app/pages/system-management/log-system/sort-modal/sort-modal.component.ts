import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { FilterTypeModel } from '../../shared/models/log.model';
import { MainService } from '@core/services/main/main.service';
import { ObjClassModel } from '@app/shared/models/main.model';
import { DateLib } from '@core/lib/date';

@Component({
  selector: 'log-filter-modal',
  templateUrl: './sort-modal.component.html',
  styleUrls: ['./sort-modal.component.scss']
})
export class SortModalComponent implements OnInit {

  @Output() onFilter = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('filterLogModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  currentFilterMode: string = "weekly";
  fromDate: string = "";
  toDate: string = "";
  type: FilterTypeModel = new FilterTypeModel;

  funcModuleCodes: string = "FMITDA,FMPB";
  sortBy: string = "layerGroup";
  sort: string = "asc";
  listObjClasses: ObjClassModel[] = [];
  selectboxTitle: string = "log_system-selectbox_all_data";

  selectActionAccessLog: string = "";
  selectResultAccessLog: string = "";

  constructor(public authService: AuthService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal,
    private mainService: MainService) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  ngOnInit(): void {
    
  }

  clickLink(){
    //check mode -> set from & toDate -> return
    if (this.toDate < this.fromDate) {
      this.toast.error(this.translate.instant("log_system-filter_date2date_error"))
    } else {
      if (this.type.type == "ObjClass") {
        let returnData = {
          mode: this.currentFilterMode,
          fromDate: this.fromDate,
          toDate: this.toDate,
          type: this.type
        };
        this.onFilter.emit(returnData);
      }
  
      if (this.type.type == "AccessLog") {
        let returnData = {
          mode: this.currentFilterMode,
          fromDate: this.fromDate,
          toDate: this.toDate,
          type: {
            type: "AccessLog",
            currentSelect: {
              action: this.selectActionAccessLog,
              result: this.selectResultAccessLog
            }
          }
        };
        this.onFilter.emit(returnData);
      }
    }
  }

  open(currentMode: string, fromDate: string, toDate: string, type: FilterTypeModel ) {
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
    this.currentFilterMode = currentMode;
    this.fromDate = fromDate;
    this.toDate = toDate;
    this.type = type;
    if (this.type.type == "ObjClass") {
      this.loadData();
      if (this.type.currentSelect && this.type.currentSelect.name) this.selectboxTitle = this.type.currentSelect.name
      else this.selectboxTitle = "log_system-selectbox_all_data";
    }
    if (this.type.type == "AccessLog") {
      this.selectActionAccessLog = this.type.currentSelect.action;
      this.selectResultAccessLog = this.type.currentSelect.result;
    }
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

  checkMode(mode: string) {
    if (this.currentFilterMode == mode) return true;
    else return false
  }

  onChangeMode(mode: string){
    this.currentFilterMode = mode;
    if (this.currentFilterMode === "week") {
      this.fromDate = DateLib.beforeToDate(7, "YYYYMMDD");
      this.toDate = DateLib.afterToDate(1, "YYYYMMDD");
    }
    if (this.currentFilterMode === "month") {
      this.fromDate = DateLib.beforeToDate(30, "YYYYMMDD");
      this.toDate =  DateLib.afterToDate(1, "YYYYMMDD");
    }
  }

  loadData(){
    try {
      this.mainService.getListObjClass(this.funcModuleCodes, this.sort, this.sortBy, "", 1).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjClasses = result.data as ObjClassModel[];
          let objClassCancel = {
            code: "",
            createdAt: "",
            funcModuleCode: "",
            hasPerm: 1,
            hasShape: 1, 
            iconUrl: "",
            id: "",
            layerUrl: "",  
            name: this.translate.instant("log_system-selectbox_all_data"),
            nameEn: "", 
            shapeType: "",  
            subCode: "",
            extra: "",
          } as ObjClassModel;
          this.listObjClasses.unshift(objClassCancel);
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

  onSelectObjClass($event){
    this.type.currentSelect = $event.data;
  }

}
