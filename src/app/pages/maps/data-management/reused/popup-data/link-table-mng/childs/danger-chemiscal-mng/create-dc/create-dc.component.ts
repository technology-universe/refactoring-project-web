import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { MapService } from '@core/map/services/map.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { AutoFormProcess } from "@core/lib/auto-form-process";

@Component({
  selector: 'create-danger-chemical',
  templateUrl: './create-dc.component.html',
  styleUrls: ['./create-dc.component.scss']
})
export class CreateDcComponent implements OnInit {

  @Input() centerPage:boolean;
  @Input() size: string;
  @Output() onActionSuccess = new EventEmitter<object>();
  @ViewChild('actionDangerChemicalMngModal') modal: any;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  childData: ChildTableModel = new ChildTableModel;
  childLayer: LayerListModel = new LayerListModel;
  childFields: LayerFieldsModel[] = [];
  notShowingFields: string[] = ["id", "createdat", "tradecode", "updatedat", "statusupdat", "shape"];

  showingData: any;
  updateDataId: string = "";

  actionType: string = "create";
  isCreateModal: boolean = true;
  isShowLoading: boolean = false;

  _returnData: object = {};
  basicDataType: string[] = ["string", "double", "int", "float", "Date", "DateTime", "ArrayObjType"];

  dangerChemicalCode: string = "ChemicalDanger";
  tradeCode: string = "";

  constructor(private modalService: NgbModal, private toast: ToastrService, public translate: TranslateService, private layerListService: LayerListService, 
    private authService: AuthService, private mapService: MapService) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  open(tradeCode: string, actionType: string, actionData: any) {
    //reset data
    this.childData = new ChildTableModel;
    this.childLayer = new LayerListModel;
    this.childFields = [];
    this.tradeCode = "";

    this.showingData = actionData;
    this.tradeCode = tradeCode;
    this.actionType = actionType;
    this.checkActionType(this.actionType);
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

  openModal(){
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      centered: this.centerPage,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  close(){
    this.modalReference.close();
  }

  checkActionType(actionType){
    if (actionType == "create") {
      this.isCreateModal = true;
      this.showingData = null;
    }
    
    if (actionType == "update") {
      this.isCreateModal = false;
      if (this.showingData) this.updateDataId = this.showingData.id;
    }
    this.getCurrentObjClass(this.dangerChemicalCode, "");
    this.getLayerFields(this.dangerChemicalCode, "");
  }
  
  getCurrentObjClass(layerCode, layerSubCode) {
    try {
      this.layerListService.getObjClassByCodeAndSubCode(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as LayerListModel[];
          for (let oc of data) {
            if (oc.code.toLowerCase() === layerCode.toLowerCase()) {
              this.childLayer = oc;
              break;
            }
          }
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

  getLayerFields(layerCode, layerSubCode){
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.childFields = result.data as LayerFieldsModel[];
          this.openModal();
          this.filterNotInputFields();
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

  //#region Auto Form
  checkType(value){
    return typeof value;
  }

  orderBySeqNumber = (old, nw) => {
    if( old.value.seqNumber > nw.value.seqNumber){
      return 1
    } else {
      return -1
    }
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreateModal, this.childFields, this.notShowingFields);
  }
  //#endregion

  //#region submit data
  submit(){
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) { 
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      data["TradeCode"] = this.tradeCode;
      if (this.isCreateModal) this.create(data);
      else this.update(this.updateDataId, data);
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }

  create(data){
    try {
      this.mapService.addFeatureToLayer(this.dangerChemicalCode, "", data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("global_create_success"));
          this.onActionSuccess.emit();
          this.close();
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

  update(id: string, data){
    try {
      this.mapService.updateFeatureToLayer(this.dangerChemicalCode, "", id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("global_update_success"));
          this.onActionSuccess.emit();
          this.close();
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
  //#endregion

  checkFirstInputKey(key: string){
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }

}
