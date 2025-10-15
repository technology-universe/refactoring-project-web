import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ShapeModel, MapClickedModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { MapService } from '@app/core/map/services/map.service';
import { DrawType } from '@app/core/map/enums/drawType';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { FileUploadModalV2Component } from '@app/reused/file-upload-modal-v2/file-upload-modal.component';
import { FilesUploadModel } from '@app/reused/shared/models/reused.model';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'action-link-table',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

  @Input() centerPage: boolean;
  @Input() size: string;
  @Output() onActionSuccess = new EventEmitter<object>();
  @ViewChild('actionLinkTableMngModal') modal: any;
  // scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  childData: ChildTableModel = new ChildTableModel;
  childLayer: LayerListModel = new LayerListModel;
  childFields: LayerFieldsModel[] = [];
  parentCode: string = "";
  parentBusinessCode: string = "";
  //  "censorshipstatus","status",
  // notShowingFieldCreate: string[] = ["id", "createdat", "code","businesscode", "updatedat", "statusupdat", "shape", "district", "ward", "objectid", "typecode", "censorshipstatus"];
  // notShowingFieldUpdate: string[] = ["id", "createdat", "code","businesscode", "updatedat", "statusupdat", "shape", "district", "ward", "objectid", "typecode"];
  notShowingFieldCreate: string[] = ['shape'];
  notShowingFieldUpdate: string[] = ['shape'];
  notShowingField: string[] = [];
  showingData: any;
  parentLayer: LayerListModel = new LayerListModel;
  updateDataId: string = "";

  isCollapsed:boolean = true;
  censorshipStatusSub:string = 'CensorshipStatus';
  censorshipStatusCodeSub:string = 'CensorshipStatusCode';
  isCensor:boolean = false;
  // refuseReason:string = '';
  
  actionType: string = "create";
  isCreateModal: boolean = true;
  isShowLoading: boolean = false;
  isShowMap: boolean = false;
  isShowFillingInput: boolean = false;
  mapShape: ShapeModel = new ShapeModel;

  parent: any;
  insideOutsideData: any;
  coords: string = "";
  fillingInputShape: ShapeModel = new ShapeModel;
  mapClickedShape: ShapeModel = new ShapeModel;
  mapClicked: MapClickedModel = new MapClickedModel;
  _returnData: object = {};

  @ViewChild(FileUploadModalV2Component) _uploadFileModal: FileUploadModalV2Component;
  modalTitle: string = "Tải tập tin";
  title: string = "";
  subTitle: string = "";
  fileInfoUploaded: FilesUploadModel[] = [];
  fileType: string = ""

  constructor(
    private modalService: NgbModal,
    private toast: ToastrService,
    private translate: TranslateService,
    private layerListService: LayerListService,

    private authService: AuthService,
    private mapService: MapService,
    private _basicService: BasicService) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'xl'; //size: sm, md, lg, xl
  }

  open(data: ChildTableModel, actionType: string, actionData: any, parent: any) {
    this.parent = parent;
    
    this.fileType = data.code

    const parentCode = parent.parentData.code;
    const parentBusinessCode = parent.parentData.businessCode;
    const parentLayer = parent.parentLayer;

    //reset data
    this.childData = new ChildTableModel;
    this.childLayer = new LayerListModel;
    this.childFields = [];
    this.mapShape = new ShapeModel;
    this.coords = "";
    this.isShowMap = false;
    this.isShowFillingInput = false;
    this.isCollapsed = true;
    this.showingData = actionData;
    this.childData = data;
    this.actionType = actionType;
    this.parentCode = parentCode;
    this.parentBusinessCode = parentBusinessCode;
    this.parentLayer = parentLayer;
    this.checkActionType(this.actionType);
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  openModal() {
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

  close() {
    this.modalReference.close();
  }

  checkActionType(actionType) {
    this.fileInfoUploaded = []

    if (actionType == "create") {
      this.isCreateModal = true;
      this.notShowingField = this.notShowingFieldCreate;
      this.showingData = null;   
    }
    if (actionType == "update") {
      this.notShowingField = this.notShowingFieldUpdate;
      this.isCreateModal = false;
      if (this.showingData) this.updateDataId = this.showingData.id;
      if (this.fileType.includes("Postinspec") && this.showingData?.fileURL){
        this.fileInfoUploaded.push({
          downloadFileURI: this.showingData.fileURL,
          fileName: this.showingData.fileName,
          name: this.showingData.fileName,
          type: this.showingData.fileType,
          fileSize: this.showingData.fileSize,
        });
      }
    }
    this.getCurrentObjClass(this.childData.code, this.childData.subCode);
    this.getLayerFields(this.childData.code, this.childData.subCode);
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

  getLayerFields(layerCode, layerSubCode) {
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.childFields = result.data as LayerFieldsModel[];        
        this.childFields = this.childFields.filter(objField => objField?.[this.isCreateModal ? ObjectFieldShowType.Create : ObjectFieldShowType.Update]);
        for (let field of this.childFields) {  
          if(field.code.toLowerCase() == "censorshipstatus" && !this.isCreateModal){
            this.isCensor = true;
            if(this.showingData[Basic.lowercaseFirstLetter(field.code)].code == '2'){
              this.isCollapsed = false;
            }
            // this.refuseReason = this.showingData['refuseReason'] ? this.showingData['refuseReason'] : '';
          } 
          if (field.code.toLowerCase() === "shape") {
            this.isShowMap = true;
          }
          if(field.code.toLowerCase() == 'incidenttype' || field.code.toLowerCase() == 'incidentdate'){ // required update
            field.required = 1;
          }

        }

        if (this.isShowMap) {
          if (this.isCreateModal) this.mapShape = new ShapeModel;
          else {
            this.mapShape = this.showingData ? this.showingData.shape : new ShapeModel;
            if (this.mapShape?.coordinates) this.coords = this.mapShape?.coordinates[0] + "," + this.mapShape?.coordinates[1];
          }
        }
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
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreateModal, this.childFields, this.notShowingField);
  }

  onFormChange($event) {
    this._returnData = $event;

    const inSideOutSideCode = this._returnData?.['InsideOutside']?.object?.code;
    const parentData = inSideOutSideCode === 'INCLUSTER' ? this._returnData?.['IndustrialClusters'].object : inSideOutSideCode === 'INPARK' ? this._returnData?.['IndustrialPark'].object : undefined;
    const parentLayer = this._basicService?.listObjClass?.find(item => item.code === (inSideOutSideCode === 'INCLUSTER' ? 'IndustrialCluster' : inSideOutSideCode === 'INPARK' ? 'IndustrialPark' : undefined));
    if (parentData && parentLayer) this.insideOutsideData = { parentData: parentData, parentLayer: parentLayer };

    if(this._returnData[this.censorshipStatusSub] && this._returnData[this.censorshipStatusSub].value == "2"){
      this.isCollapsed = false;
      // this.refuseReason = '';
    }
    else{
      this.isCollapsed = true;
    }
  }
  //#endregion

  //#region submit data
  submit() {
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      data["Code"] = this.parentCode;
      if (this.parentBusinessCode) data["BusinessCode"] = this.parentBusinessCode;
      if (this.coords) {
        let lnglatArr = this.coords.split(",");
        if (this.isCreateModal || (
            !this.isCreateModal && ((
              this.mapShape?.coordinates &&
              (parseFloat(lnglatArr[0]) != this.mapShape?.coordinates[0]) &&
              (parseFloat(lnglatArr[1]) != this.mapShape?.coordinates[1])) ||
              !this.mapShape?.coordinates))) {
          data["Shape"] = {
            type: "Point",
            coordinates: [parseFloat(lnglatArr[0]), parseFloat(lnglatArr[1])]
          };
          data["District"] = {
            code: (this.mapClicked.district && this.mapClicked.district.code) ? this.mapClicked.district.code : null
          }
          data["Ward"] = {
            code: (this.mapClicked.ward && this.mapClicked.ward.code) ? this.mapClicked.ward.code : null
          }
        }
      }
      
      if (this.fileType.includes("Postinspec")){
        if (this.fileInfoUploaded[0]){
          data["FileName"] = this.fileInfoUploaded[0].fileName
          data["FileSize"] = this.fileInfoUploaded[0].fileSize.toString()
          data["FileType"] = this.fileType
          data["FileURL"] = this.fileInfoUploaded[0].downloadFileURI
        }
      }
      
      if (this.isCreateModal) {
        data[this.censorshipStatusCodeSub] = '1';
        this.create(data)
      }
      else {
        if (data["Year"] && (data["Year"] == this.showingData.year)) {
          delete data["Year"];
        }
        if(data[this.censorshipStatusSub]){
          data[this.censorshipStatusCodeSub] = data[this.censorshipStatusSub].code;
          // if(data[this.censorshipStatusSub].code == '2' && this.refuseReason){
          //   data['RefuseReason'] = this.refuseReason;
          // }
        }
        this.update(this.updateDataId, data);
      }
    } else {
      AutoFormProcess.showFieldErrors(requirementData, this.toast, this.translate);
    }
  }

  create(data) {
    if (this.parentLayer.subCode) data["TypeCode"] = this.parentLayer.subCode;
    this.mapService.addFeatureToLayer(this.childData.code, this.parentLayer.subCode, data).subscribe(rs => {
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

  update(id: string, data) {
    if (this.parentLayer.subCode) data["TypeCode"] = this.parentLayer.subCode;
    this.mapService.updateFeatureToLayer(this.childData.code, this.parentLayer.subCode, id, data).subscribe(rs => {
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

  onMapClicked($event: MapClickedModel) {
    this.mapClickedShape = $event.shape;
    this.mapClicked = $event;
    setTimeout(() => {
      this.coords = this.mapClickedShape.coordinates[0] + "," + this.mapClickedShape.coordinates[1];
      this.isShowFillingInput = false;
    });
  }

  checkFirstInputKey(key: string) {
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }

  toggleFillingInput() {
    this.isShowFillingInput = !this.isShowFillingInput;
  }

  onFillingInput($event) {
    this.fillingInputShape = new ShapeModel;
    this.fillingInputShape.coordinates = $event;
    this.fillingInputShape.type = DrawType.Point;
    // this.mapClickedShape = $event.shape;
    // this.mapClicked = $event;
    // this.coords = this.mapClickedShape.coordinates[0] + "," + this.mapClickedShape.coordinates[1];
    // this.pubSubService.onFillingCoordinates(this.mapClickedShape);
  }

  //#region Validate Input
  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }
  
  isDisabled() {
    const requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    return !requirementData.isValid || (this.childData.code === 'IndustrialClusterEnt' && !this.coords);
  }

  openUploadFileModal() {
    this._uploadFileModal.open(this.modalTitle, this.title, this.subTitle);
  }

  updateURL($event) {
    this.fileInfoUploaded = [...$event];
  }
  //#endregion
}
