import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import {NgbModal, ModalDismissReasons, NgbModalRef} from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { MapService } from '@core/map/services/map.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { PopupEditorInputModel } from "@reused/shared/models/popup.model";

@Component({
  selector: 'action-link-table',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

  @Input() centerPage:boolean;
  @Input() size: string;
  @Output() onActionSuccess = new EventEmitter<object>();
  @ViewChild('actionLinkTableMngModal') modal: any;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;
  confirmData: any;

  childData: ChildTableModel = new ChildTableModel;
  childLayer: LayerListModel = new LayerListModel;
  childFields: LayerFieldsModel[] = [];
  parentCode: string = "";
  notShowingFields: string[] = ["id", "createdat", "updatedat", "statusupdat", "shape"];

  showingData: any;
  updateDataId: string = "";

  actionType: string = "create";
  isCreateModal: boolean = true;
  isShowLoading: boolean = false;

  _returnData: object = {};
  

  constructor(private modalService: NgbModal, private toast: ToastrService, public translate: TranslateService, private layerListService: LayerListService, 
    private authService: AuthService, private mapService: MapService) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  clickLink(){
    // this.onClick.emit(this.confirmData);
  }

  open(data: ChildTableModel, actionType: string, actionData: any, parentCode: string) {
    this.childData = new ChildTableModel;
    this.childLayer = new LayerListModel;
    this.childFields = [];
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
    this.showingData = actionData;
    this.childData = data;
    this.actionType = actionType;
    this.parentCode = parentCode;
    this.checkActionType(this.actionType)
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

  checkActionType(actionType){
    if (actionType == "create") {
      this.isCreateModal = true;
      this.showingData = null;
    }
    
    if (actionType == "update") {
      this.isCreateModal = false;
      if (this.showingData) this.updateDataId = this.showingData.id;
    }
    this.getCurrentObjClass(this.childData.code, this.childData.subCode);
    this.getLayerFields(this.childData.code, this.childData.subCode);
  }

  getLayerFields(layerCode, layerSubCode){
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.childFields = result.data as LayerFieldsModel[];
          this.filterNotInputFields();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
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
        this.toast.error(error.statusText);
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

  checkShowingField(field: string){
    let allowFields = ["id","code", "createdat", "updatedat", "statusupdat", "shape"]
    if (allowFields.includes(field.toLowerCase())) return false;
    else return true;
  }

  filterNotInputFields() {
    this._returnData = {};
    for (let field of this.childFields){
      if (this.checkShowingField(field.code)) {
        if (field.dataType === "string") this._returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          seqNumber: field.seqNum,
          value: this.isCreateModal ? null : this.showingData[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : "",
          required: field.required ? field.required : 0
        } as PopupEditorInputModel;

        if ((field.dataType === "ObjType" || field.dataType === "EconomicSector") && field.componentUI == "Combobox(SingleChoice)") {
          let value;
          if (this.isCreateModal) value = null
          else value = this.showingData[Basic.lowercaseFirstLetter(field.code)] ? this.showingData[Basic.lowercaseFirstLetter(field.code)].code : null;
          
          this._returnData[field.code] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: value,
            apiUrl: field.apiURL ? field.apiURL : "",
            componentUi: field.componentUI ? field.componentUI : "",
            required: field.required ? field.required : 0
          } as PopupEditorInputModel;
        }

        if (field.componentUI == "Combobox(MultiChoice)") {
          let value;
          if (this.isCreateModal)  {
            value = null
          } else {
            let currentValue = this.showingData[Basic.lowercaseFirstLetter(field.code)] ? this.showingData[Basic.lowercaseFirstLetter(field.code)] : null;
            if (currentValue){
              value = [];
              for (let item of currentValue){
                value.push(item.code)
              }
            } else {
              value = null;
            }
          } 
          this._returnData[field.code] = {
            type: "ArrayObjType",
            name: field.name,
            seqNumber: field.seqNum,
            value: this.isCreateModal ? null : value,//dạng string[]
            apiUrl: field.apiURL ? field.apiURL : "",
            componentUi: field.componentUI ? field.componentUI : "",
            required: field.required ? field.required : 0
          } as PopupEditorInputModel;
        }
        
        if (field.dataType === "double" || field.dataType === "int") this._returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          seqNumber: field.seqNum,
          value:  this.isCreateModal ? null : this.showingData[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : "",
          required: field.required ? field.required : 0
        } as PopupEditorInputModel; 

        if (field.dataType === "Date" || field.dataType === "DateTime") this._returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          seqNumber: field.seqNum,
          value:  this.isCreateModal ? null : this.showingData[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : "",
          required: field.required ? field.required : 0
        } as PopupEditorInputModel; 
      }
    }
    console.log(this._returnData);
  }
  //#endregion

  //#region submit data
  dataProcessingForActionObj(data){
    let obj = {}
    for (const [key, value] of Object.entries(data)) {
      let _value = value as any
      if ((_value.type == "ObjType" || _value.type == "EconomicSector") && _value.componentUi == "Combobox(SingleChoice)") {
        if (_value.value) {
          obj[key] = {
            code: _value.value
          }
        } else {
          obj[key] = null
        }
      } else if (_value.type == "ArrayObjType" && _value.componentUi == "Combobox(MultiChoice)") {
        if (_value.value) {
          let stringArr = _value.value as string[];
          let arr = [];
          for (let i of stringArr) {
            arr.push({
              code: i
            })
          }
          obj[key] = arr;
        } else {
          obj[key] = null
        }
      } else if (_value.type == "string"){
        obj[key] = Basic.trimAndRemoveDoubleSpace(_value.value);
      } else {
        obj[key] = _value.value;
      }
    }
    return obj;
  }

  submit(){
    let data = this.dataProcessingForActionObj(this._returnData);
    data["Code"] = this.parentCode;
    console.log(data)
    if (this.isCreateModal) this.create(data)
    else this.update(this.updateDataId, data);
  }

  create(data){
    try {
      this.mapService.addFeatureToLayer(this.childData.code, this.childData.subCode, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("global_create_success"));
          this.onActionSuccess.emit();
          this.close();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  update(id: string, data){
    try {
      this.mapService.updateFeatureToLayer(this.childData.code, this.childData.subCode, id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("global_update_success"));
          this.onActionSuccess.emit();
          this.close();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  //#endregion

}
