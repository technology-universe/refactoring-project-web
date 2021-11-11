import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router, NavigationEnd } from "@angular/router";

import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { Basic } from '@core/lib/basic';
import { LayerListModel, LayerFieldsModel, LayerEditorModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { PopupEditorInputModel } from "@reused/shared/models/popup.model";
import { PopupConfig } from '@reused/shared/config/popup.config';

import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

import { ExtendedManagementService } from '../../../shared/services/extended-management.service';
@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  @ViewChild("selectboxTimeId") _selectboxTime: SelectboxWSearchComponent;
  constructor(private router: Router,
    private activatedRoute: ActivatedRoute,
    private extMgntService: ExtendedManagementService,
    private authService: AuthService,
    private toast: ToastrService,
    private layerListService: LayerListService) {
    this.activatedRoute.paramMap.subscribe(param => {
      this.enterpriseCode = param.get('code');
      this.getEnterprisesByCode(this.enterpriseCode);
      this.getExtendLayerByCode(this.layerCode, this.layerSubCode, this.enterpriseCode);
    })
    this.getLayerFields(this.layerCode, this.layerSubCode, true);
  }
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  public layerCode: string = "Inspection";
  public layerSubCode: string = "";
  public enterpriseCode: string = "";
  public enterpriseInfo: any = {};
  public dictExtendInfoData: any = {};
  public listTime: any = [];
  public _returnData: object = {};
  public _returnDataEnt: object = {};
  public allFields: LayerFieldsModel[] = [];
  public allFieldEnts: LayerFieldsModel[] = [];
  public codeField: LayerFieldsModel = new LayerFieldsModel;
  private curId: string = "";
  private _notShowingExtendedFields: string[] = PopupConfig.notShowingExtendedFields;
  private _notShowingEditorFields: string[] = PopupConfig.notShowingEditorFields;
  ngOnInit(): void {
    
  }

  back() {
    this.router.navigate(["data-management/extended/Inspection"]);
  }
  //#region Function UI
  selectionLinkYear: string = "";
  onSelectTime($event) {
    console.log($event)
    let selctionItem = $event.data;
    // this.curId = selctionItem.id;
    this._returnData =  this.filterNotInputFields(this.allFields, this.dictExtendInfoData[selctionItem.id]);
  }
  orderBySeqNumber = (old, nw) => {
    if (old.value.seqNumber > nw.value.seqNumber) {
      return 1
    } else {
      return -1
    }
  }
  selectionLinkTime: boolean = true;
  createLink(){

  }
  updateLink(){

  }
  deleteLink(){

  }
  //#endregion
  //#region Function Data
  getEnterprisesByCode(code: string) {
    try {
      this.extMgntService.getBaseEntByCode(code).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.enterpriseInfo = result.data;
          this.getLayerFields(
            this.enterpriseInfo.objClass.code,
            this.enterpriseInfo.objClass.subCode,
            false);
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
  getExtendLayerByCode(layerCode: string, layerSubCode: string, code: string) {
    try {
      this.extMgntService.getExtendLayerByCode(layerCode, layerSubCode, code).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // this.listExtendInfoData = result.data;
          for (let item of result.data) {
            this.listTime.push({ id: item.id, name: Basic.formatDateTime(item.time) });
            this.dictExtendInfoData[`${item.id}`] = item;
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
  getLayerFields(layerCode, layerSubCode, flag) {
    if(flag){
      this.allFields = [];
      this._returnData = {};
    } else {
      this.allFieldEnts = [];
      this._returnDataEnt = {}
    }
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if(flag){
            this.allFields = result.data as LayerFieldsModel[];
            this.getCodeField();
          } else {
            this.allFieldEnts = result.data as LayerFieldsModel[];
            this._returnDataEnt = this.filterNotInputFields(this.allFieldEnts, this.enterpriseInfo);
          }
          // this.filterNotInputFields();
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
  getCodeField() {
    this.codeField = new LayerFieldsModel;
    for (let flds of this.allFields) {
      if (flds.code === "Code") this.codeField = flds;
    }
  }
  checkShowingField(field: string) {
    if (this._notShowingExtendedFields.includes(field.toLowerCase())) return false;
    else return true;
  }
  filterNotInputFields(allFields, dictData) {
    let returnData: object = {};
    for (let field of allFields) {
      if (this.checkShowingField(field.code)) {
        if (field.dataType === "string") returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          seqNumber: field.seqNum,
          value: dictData[Basic.lowercaseFirstLetter(field.code)], // "this._isCreateExtened ? null : this._data[Basic.lowercaseFirstLetter(field.code)]",
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : "",
          required: field.required ? field.required : 0
        } as PopupEditorInputModel;

        if (field.dataType === "ObjType" && field.componentUI == "Combobox(SingleChoice)") {
          // let value;
          let value = dictData[Basic.lowercaseFirstLetter(field.code)];

          returnData[field.code] = {
            type: field.dataType,
            name: field.name,
            seqNumber: field.seqNum,
            value: value,
            apiUrl: field.apiURL ? field.apiURL : "",
            componentUi: field.componentUI ? field.componentUI : "",
            required: field.required ? field.required : 0
          } as PopupEditorInputModel;
        }

        if (field.dataType.includes("List") && field.componentUI == "Combobox(MultiChoice)") {
          let value;
          let currentValue = dictData[Basic.lowercaseFirstLetter(field.code)];
          if (currentValue) {
            value = [];
            for (let item of currentValue) {
              value.push(item.code)
            }
          } else {
            value = null;
          }
          returnData[field.code] = {
            type: "ArrayObjType",
            name: field.name,
            seqNumber: field.seqNum,
            value: value,//dạng string[]
            apiUrl: field.apiURL ? field.apiURL : "",
            componentUi: field.componentUI ? field.componentUI : "",
            required: field.required ? field.required : 0
          } as PopupEditorInputModel;
        }

        if (field.dataType === "double" || field.dataType === "int") returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          seqNumber: field.seqNum,
          value: dictData[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : "",
          required: field.required ? field.required : 0
        } as PopupEditorInputModel;

        if (field.dataType === "Date" || field.dataType === "DateTime") returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          seqNumber: field.seqNum,
          value: dictData[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : "",
          required: field.required ? field.required : 0
        } as PopupEditorInputModel;
      }
    }
    return returnData;
  }
  //#endregion
}
