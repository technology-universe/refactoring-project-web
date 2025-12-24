import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { zip } from 'rxjs';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { Basic } from '@core/lib/basic';
import { LayerListModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { AutoFormDataModel } from "@reused/shared/models/popup.model";
import { PopupConfig } from '@reused/shared/config/popup.config';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ExtendedManagementService } from '../../../shared/services/extended-management.service';
import { BaseEntModel } from '../../../shared/models/extended-data.model';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit, OnDestroy {
  @ViewChild("selectboxTimeId") _selectboxTime: SelectboxWSearchComponent;
  @ViewChild(ConfirmModalComponent) deleteModal;
  constructor(private router: Router,
    private activatedRoute: ActivatedRoute,
    private extMgntService: ExtendedManagementService,
    private authService: AuthService,
    private toast: ToastrService,
    private layerListService: LayerListService,
    private translate: TranslateService,
    public basicService: BasicService,
    private userPermService: UserPermissionService,
    private extendedDataService: ExtendedDataService) {
    this.activatedRoute.paramMap.subscribe(params => {
      this.enterpriseCode = params.get('code');
      this.getDetail(this.enterpriseCode);
      this.getEnterprisesByCode(this.enterpriseCode);
      this.loadObjClassData();
    })
  }
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  // Delete Modal
  public title: string;
  public subTitle: string;
  public modalType: string;

  public extendedCode: string = "CleanerProdEnt";
  public layerSubCode: string = "";
  public enterpriseCode: string = "";
  public enterpriseInfo: any = {};
  public dictExtendInfoData: any = {};
  public listEvalType: any = [];
  public _returnData: object = {};
  public allFields: LayerFieldsModel[] = [];
  public baseEntData: BaseEntModel = new BaseEntModel;
  public codeField: LayerFieldsModel = new LayerFieldsModel;
  public curId: string = "";
  public curEvalType: string = "";
  private curEvalTypeDefault: string = "Không xác định";
  public selectionEvalType: boolean = false;
  public cleanerProdEntInfo: any;
  private _notShowingExtendedFields: string[] = PopupConfig.notShowingExtendedFields;
  public currentLayer: LayerListModel = new LayerListModel;

  _permissionViewType: PermissionType = PermissionType.view;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionDeleteType: PermissionType = PermissionType.delete;

  private getDetail$: any;
  ngOnInit(): void {
    this.activatedRoute.queryParams.subscribe(params => {
      this.curId = params.id ? params.id : null;
      if (this.curEvalType != null && Object.keys(this.dictExtendInfoData).length != 0) {
        this.selectionEvalType = true;
        this.curEvalType = this.dictExtendInfoData[this.curId]['time'];
        this._returnData = this.filterNotInputFields(this.allFields, this.dictExtendInfoData[this.curId]);
      }
    })
  }
  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }
  ngOnDestroy() {
    this.getDetail$.unsubscribe()
  }

  private getDetail(enterpriseCode: string) {
    this.getDetail$ = zip(
      this.activatedRoute.queryParams,
      this.extMgntService.getExtendLayerByCode(this.extendedCode, this.layerSubCode, enterpriseCode,"",""),
      this.layerListService.getLayerFields(this.extendedCode, this.layerSubCode),
      this.extMgntService.getListEnterprisesGroupCode(this.extendedCode, this.layerSubCode, "", enterpriseCode)
    ).subscribe(values => {
      const listEvalType: any = [];
      const dictExtendInfoData: any = {};
      const cleanerProdList = values[1] as ApiReturnModel;
      if (cleanerProdList.code == 0) {
        if(cleanerProdList.data.length == 0){
          this.basicService.backToPreviousPage(`data-management/extended/${this.layerSubCode}`);
        }
        for (let item of cleanerProdList.data) {
          listEvalType.push({ id: item.id, name: item.evaluationType?.name || this.curEvalTypeDefault });
          dictExtendInfoData[`${item.id}`] = item;
        }
        this.listEvalType = listEvalType;
        this.dictExtendInfoData = dictExtendInfoData;
      } else {
        if (!this.authService.checkInvalidResponse(cleanerProdList)) this.toast.error(cleanerProdList.message);
      }

      const cleanerProdFields = values[2] as ApiReturnModel;
      if (cleanerProdFields.code == 0) {
        this.allFields = cleanerProdFields.data as LayerFieldsModel[];
        this.getCodeField();
      } else {
        if (!this.authService.checkInvalidResponse(cleanerProdFields)) this.toast.error(cleanerProdFields.message);
      }

      const cleanerProdInfo = values[3] as ApiReturnModel;
      if (cleanerProdInfo.code == 0) {
        this.cleanerProdEntInfo = cleanerProdInfo.data[0];
      } else {
        if (!this.authService.checkInvalidResponse(cleanerProdInfo)) this.toast.error(cleanerProdInfo.message);
      }

      let currentId = cleanerProdInfo.data[0].latestId;
      if(values[0].id in dictExtendInfoData) currentId = values[0].id;

      if (currentId != null) {
        this.selectionEvalType = true;
        this.curId = currentId;
        this._returnData = this.filterNotInputFields(cleanerProdFields.data, dictExtendInfoData[currentId]);
        const value = dictExtendInfoData[currentId]['evaluationType'];
        this.curEvalType = value ? value['name'] : this.curEvalTypeDefault;
      }
    }, error => {
      this.toast.error(error.message);
    });
  }
  back() {
    this.basicService.backToPreviousPage(`data-management/extended/${this.extendedCode}`);
  }
  //#region Function UI
  onSelectTime($event) {
    let selctionItem = $event.data;
    this.selectionEvalType = true;
    this.curId = selctionItem.id;
    const value = this.dictExtendInfoData[selctionItem.id]['evaluationType'];
    this.curEvalType = value ? value['name'] : this.curEvalTypeDefault;
    this.changeUrl()
    this._returnData = this.filterNotInputFields(this.allFields, this.dictExtendInfoData[selctionItem.id]);
  }
  orderBySeqNumber = (old, nw) => {
    if (old.value.seqNumber > nw.value.seqNumber) {
      return 1
    } else {
      return -1
    }
  }
  createLink() {
    this.router.navigate([`data-management/extended/${this.extendedCode}/createByCode/${this.enterpriseCode}`]);
  }
  updateLink() {
    if(this.listEvalType.length == 0) return;
    this.router.navigate([`data-management/extended/${this.extendedCode}/update/${this.curId}`]);
  }
  deleteLink() {
    if(this.listEvalType.length == 0) return;
    this.title = "extended-management-delete-title";
    this.subTitle = "extended-management-delete-confirm";
    this.modalType = "delete";
    this.deleteModal.open(this.curId);
  }
  submit(event) {
    this.deleteModal.close();
    this.extMgntService.deleteData(this.extendedCode, this.layerSubCode, event).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant('extended-management-delete-success'));
        this.curEvalType = "";
        this.getListData(this.extendedCode, this.layerSubCode, "", this.enterpriseCode);
        this.getExtendLayerByCode(this.extendedCode, this.layerSubCode, this.enterpriseCode,"","");
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  formatDate(date: string){
    if(date === "") return "";
    return Basic.formatDateTime(date);
  }
  changeUrl(id: string = "") {
    let currentUrl = window.location.pathname;
    let data = [{
      key: "id",
      value: id != "" ? id :this.curId
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }
  //#endregion
  //#region Function Data
  getEnterprisesByCode(code: string) {
    this.extMgntService.getBaseEntByBusinessCode(code).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.enterpriseInfo = result.data;
        this.baseEntData = result.data as BaseEntModel;
        this.getLayerFields(
          this.enterpriseInfo.objClass.code,
          this.enterpriseInfo.objClass.subCode,
          false);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  getExtendLayerByCode(layerCode: string, layerSubCode: string, code: string, sort: string, sortBy: string) {
    this.listEvalType = [];
    this.dictExtendInfoData = {};
    this.extMgntService.getExtendLayerByCode(layerCode, layerSubCode, code, sort, sortBy).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        // this.listExtendInfoData = result.data;
        if(result.data.length == 0){
          this.basicService.backToPreviousPage(`data-management/extended/${this.layerSubCode}`);
        }
        for (let item of result.data) {
          this.listEvalType.push({ id: item.id, name: item.evaluationType?.name || this.curEvalTypeDefault });
          this.dictExtendInfoData[`${item.id}`] = item;
          this.getLayerFields(this.extendedCode, this.layerSubCode, true);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  getLayerFields(layerCode, layerSubCode, flag) {
    if (flag) {
      this.allFields = [];
      this._returnData = {};
    }
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        if (flag) {
          this.allFields = result.data as LayerFieldsModel[];
          this.getCodeField();
          const extendInfoData = this.dictExtendInfoData?.[this.curId];
          if (extendInfoData) {
            this.selectionEvalType = true;
            this._returnData = this.filterNotInputFields(this.allFields, extendInfoData);
            this.curEvalType = extendInfoData['evaluationType']?.name ?? this.curEvalTypeDefault;
          } else {
            const keyValuePair = Object.entries<any>(this.dictExtendInfoData)?.[0];
            this.curId = keyValuePair[0];
            this._returnData = this.filterNotInputFields(this.allFields, keyValuePair[1]);
            this.curEvalType = keyValuePair[1]['evaluationType']?.name ?? this.curEvalTypeDefault;
          }
          this.changeUrl();
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  getCodeField() {
    this.codeField = new LayerFieldsModel;
    for (let flds of this.allFields) {
      if (flds.code === "Code") this.codeField = flds;
    }
  }
  getListData(layerCode: string, layerSubCode: string, searchKey: string, code: string) {
    this.extMgntService.getListEnterprisesGroupCode(layerCode, layerSubCode, searchKey, code)
        .subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.cleanerProdEntInfo = result.data[0];
            // this.changeUrl(this.cleanerProdEntInfo.latestId);
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.message);
        })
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
        } as AutoFormDataModel;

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
          } as AutoFormDataModel;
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
          } as AutoFormDataModel;
        }

        if (field.dataType === "double" || field.dataType === "int") returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          seqNumber: field.seqNum,
          value: dictData[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : "",
          required: field.required ? field.required : 0
        } as AutoFormDataModel;
        if (field.dataType === "Date" || field.dataType === "DateTime") returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          seqNumber: field.seqNum,
          value: dictData[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : "",
          required: field.required ? field.required : 0
        } as AutoFormDataModel;
      }
    }
    return returnData;
  }
  loadObjClassData(){
    this.extendedDataService.getExtendedObjClassByCode(this.extendedCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.currentLayer = result.data[0] as LayerListModel;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion
}
