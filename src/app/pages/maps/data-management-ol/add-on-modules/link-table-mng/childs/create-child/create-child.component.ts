import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel, KeyValueModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { ChemistryService } from '@app/pages/category/shared/services/chemistry.service';
import { ChemistryModel } from '@app/pages/category/shared/models/category.model';
import { ConfirmInputModalComponent } from '@reused/confirm-input-modal/confirm-input-modal.component';
import { Basic } from '@app/core/lib/basic';
import { MapOLService } from '@app/core/map-ol/services/map.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'action-child-modal',
  templateUrl: './create-child.component.html',
  styleUrls: ['./create-child.component.scss']
})
export class CreateChildComponent implements OnInit {
  @Input() centerPage:boolean;
  @Input() size: string;
  @Output() onActionSuccess = new EventEmitter<object>();
  @ViewChild('actionLinkTableChildMngModal') modal: any;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  childData: ChildTableModel = new ChildTableModel;
  childLayer: LayerListModel = new LayerListModel;
  childFields: LayerFieldsModel[] = [];
  notShowingFields: string[] = [];

  showingData: any;
  updateDataId: string = "";

  grandData: any;

  actionType: string = "create";
  isCreateModal: boolean = true;
  isShowLoading: boolean = false;

  _returnData: object = {};

  parentKeyValue: KeyValueModel = new KeyValueModel;
  childObjClassCode: string = "";

  isSyncData: boolean = false;
  syncTitle: string = "map-sync_data_cas-title";
  syncContent: string = "map-sync_data_cas-content";
  syncType: string = "update";
  @ViewChild(ConfirmInputModalComponent) _syncModal: ConfirmInputModalComponent;

  constructor(
    private modalService: NgbModal,
    private toast: ToastrService,
    private translate: TranslateService,
    private layerListService: LayerListService,
    
    private authService: AuthService,
    private mapService: MapOLService,
    private chemistryService: ChemistryService) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  open(childObjClassCode: string, parentKeyValue: KeyValueModel, grandData:any, actionType: string, actionData: any) {
    //reset data
    this.childData = new ChildTableModel;
    this.childLayer = new LayerListModel;
    this.childFields = [];
    this.childObjClassCode = "";
    this.notShowingFields = ["id", "createdat", "code", "updatedat", "statusupdat", "shape", "objectid"];
    this.isSyncData = false;
    //set data
    this.showingData = actionData;
    this.grandData = grandData;
    this.parentKeyValue = parentKeyValue;
    this.notShowingFields.push(this.parentKeyValue.key.toLowerCase()); //hide Key fields when update/create
    this.childObjClassCode = childObjClassCode;
    if (this.childObjClassCode === "ChemicalDanger") this.isSyncData = true;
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
    this.getCurrentObjClass(this.childObjClassCode, "");
    this.getLayerFields(this.childObjClassCode, "");
  }
  
  getCurrentObjClass(layerCode, layerSubCode) {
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
      this.toast.error(error.message);
    })
  }

  getLayerFields(layerCode, layerSubCode){
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.childFields = result.data as LayerFieldsModel[];
        this.childFields = this.childFields.filter(objField => objField?.[this.isCreateModal ? ObjectFieldShowType.Create : ObjectFieldShowType.Update]);
        this.openModal();
        this.filterNotInputFields();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreateModal, this.childFields, this.notShowingFields);
  }

  onFormChange($event) {
    this._returnData = $event;
  }
  //#endregion

  //#region submit data
  submit(){
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) { 
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      data[this.parentKeyValue.key] = this.parentKeyValue.value;
      data['code'] = this.grandData.code;
      if (this.isCreateModal) this.create(data);
      else this.update(this.updateDataId, data);
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }

  create(data){
    this.mapService.addFeatureToLayer(this.childObjClassCode, "", data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_create_success"));
        this.onActionSuccess.emit();
        this.close();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  update(id: string, data){
    this.mapService.updateFeatureToLayer(this.childObjClassCode, "", id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_update_success"));
        this.onActionSuccess.emit();
        this.close();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion

  checkFirstInputKey(key: string){
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }

  //#region Validate Input
  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }
  //#endregion

  //#region Chemical Danger - Sync By CAS Code
  openSyncDataByCAS(){
    this._syncModal.open(null);
  }

  submitSync($event) {
    let cas = $event.inputValue;
    this.chemistryService.getByCAS(cas).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ChemistryModel;
        this.resetAndSyncData(data);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  resetAndSyncData(data: ChemistryModel) {
    let i = 1;
    for (const [key, value] of Object.entries(this._returnData)) { 
      this._returnData[key].value = null;
      i++;
      if (i == Object.keys(this._returnData).length) this.syncData(data);
    }
  }

  syncData(data: ChemistryModel){
    for (const [key, value] of Object.entries(data)) {
      if (this._returnData[Basic.uppercaseFirstLetter(key)]) {
        this._returnData[Basic.uppercaseFirstLetter(key)].value = value;
      } 
    }
    this._syncModal.close();
    this.toast.success(this.translate.instant("global_sync_data-success"));
  }
  //#endregion

}
