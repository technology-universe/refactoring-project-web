import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import {NgbModal, ModalDismissReasons, NgbModalRef} from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { MapService } from '@core/map/services/map.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { CreateDcComponent } from './create-dc/create-dc.component';

@Component({
  selector: 'danger-chemiscal-mng-modal',
  templateUrl: './danger-chemiscal-mng.component.html',
  styleUrls: ['./danger-chemiscal-mng.component.scss']
})
export class DangerChemiscalMngComponent implements OnInit {

  @Input() centerPage:boolean;
  @Input() size: string;
  @ViewChild('dangerChemiscalMngModal') modal: any;
  @ViewChild(CreateDcComponent) _actionModal: CreateDcComponent;
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  title: string = "global_delete_title";
  subTitle: string = "global_delete_subtitle";
  modalType: string = "delete";

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  closeResult: string;
  modalReference: NgbModalRef;
  confirmData: any;

  parentData: any;
  childData: ChildTableModel = new ChildTableModel;
  childLayer: LayerListModel = new LayerListModel;
  childFields: LayerFieldsModel[] = [];
  notShowingFields: string[] = ["id", "createdat", "updatedat", "statusupdat", "shape", "district", "ward"];
  
  dangerChemicalCode: string = "ChemicalDanger";
  tradeCode: string = "";

  parentLayer: LayerListModel = new LayerListModel;
  showingData: any = [];
  page: number = 1;
  pageSize: number = 5;
  searchKey: string = "";

  isShowLoading: boolean = false;
  isShowMap: boolean = false;

  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;

  constructor(private modalService: NgbModal, private toast: ToastrService, public translate: TranslateService, private layerListService: LayerListService, 
    private authService: AuthService, private mapService: MapService, private userPermService: UserPermissionService) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  open(tradeCode: string, data: ChildTableModel, parentData: any, parentLayer: LayerListModel) {
    this.childData = new ChildTableModel;
    this.childLayer = new LayerListModel;
    this.childFields = [];
    this.parentData = null;
    this.tradeCode = "";
    this.showingData = [];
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
    this.parentData = parentData;
    this.parentLayer = parentLayer;
    this.childData = data;
    this.tradeCode = tradeCode;
    this.loadData(this.tradeCode);
    this.getLayerFields(this.dangerChemicalCode, "");
    this.getCurrentObjClass(this.dangerChemicalCode, "");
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

  getLayerFields(layerCode, layerSubCode){
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.childFields = result.data as LayerFieldsModel[];
          console.log(this.childFields)
          for (let field of this.childFields){
            if (field.code.toLowerCase() === "shape") this.isShowMap = true;
            if (this.notShowingFields.includes(field.code.toLowerCase())) this.childFields = Basic.removeObj(this.childFields, field);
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

  loadData(tradeCode: string) {
    this.isShowLoading = true;
    try {
      this.mapService.getLinkTableByCode(this.dangerChemicalCode, tradeCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        this.isShowLoading = false;
        if (result.code == 0) {
          this.showingData = result.data;
        } else if (result.code == 4) {
          this.showingData = [];
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.isShowLoading = false;
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.isShowLoading = false;
      this.toast.error(error.statusText);
    }
  }

  returnFieldData(objField: LayerFieldsModel, data){
    let returnData;
    let returnVal = "";
    for (const [key, value] of Object.entries(data)) {
      if (key.toLowerCase() === objField.code.toLowerCase()) returnData = value;
    } 
    if (returnData) {
      let checkTypeReturnString = ["string", "double", "int", "number", "float"];
      if (checkTypeReturnString.includes(objField.dataType))  returnVal = returnData;
      if (objField.componentUI == "Combobox(SingleChoice)") returnVal = returnData.name;
      if (objField.componentUI == "Combobox(MultiChoice)") {
        if (returnData && returnData.length > 0) {
          returnVal = ""
          for (let data of returnData) {
            if (returnVal == "") returnVal = returnVal.concat(data.name);
            else returnVal = returnVal.concat("<br>" + data.name);
          }
        }
      } 
      if (objField.dataType === "Date") returnVal = Basic.formatDate(returnData);
      if (objField.dataType === "DateTime") returnVal = Basic.formatDateTime(returnData);

      if (returnVal) return returnVal;
      else return null;  
    } else {
      return null;
    }
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    //this.loadData(this.childData.code, this.parentData.code, this.searchKey);
  }

  create() {
    this._actionModal.open(this.tradeCode, "create", null);
  }

  update(data){
    this._actionModal.open(this.tradeCode, "update", data);
  }

  delete(data){
    this._deleteModal.open(data.id)
  }

  onActionSuccess(){
    this.loadData(this.tradeCode);
  }

  deleteData($event){
    let id = $event;
    this._deleteModal.close();
    try {
      this.mapService.deleteFeatureFromLayer(this.dangerChemicalCode, "", id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("global_delete_success"));
          this.loadData(this.tradeCode);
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

}
