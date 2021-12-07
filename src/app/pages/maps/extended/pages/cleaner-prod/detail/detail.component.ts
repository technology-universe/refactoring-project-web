import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router, NavigationEnd } from "@angular/router";
import { Observable } from "rxjs"
import { zip, combineLatest } from 'rxjs';

import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { Basic } from '@core/lib/basic';
import { LayerListModel, LayerFieldsModel, LayerEditorModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { PopupEditorInputModel } from "@reused/shared/models/popup.model";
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
    private basicService: BasicService,
    private userPermService: UserPermissionService,
    private extendedDataService: ExtendedDataService) {
    this.activatedRoute.paramMap.subscribe(params => {
      this.enterpriseCode = params.get('code');
      this.getDetail(this.enterpriseCode);
      this.getEnterprisesByCode(this.enterpriseCode);
      this.loadObjClassData();
      // this.getExtendLayerByCode(this.layerCode, this.layerSubCode, this.enterpriseCode);
      // this.getListData(this.layerCode, this.layerSubCode, "", this.enterpriseCode);
    })
  }
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  // Delete Modal
  public title: string;
  public subTitle: string;
  public modalType: string;

  public layerCode: string = "CleanerProdEnt";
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
  public selectionEvalType: boolean = false;
  public cleanerProdEntInfo: any;
  private _notShowingExtendedFields: string[] = PopupConfig.notShowingExtendedFields;
  private _notShowingEditorFields: string[] = PopupConfig.notShowingEditorFields;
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
    try {
      this.getDetail$ = zip(
        this.activatedRoute.queryParams,
        this.extMgntService.getExtendLayerByCode(this.layerCode, this.layerSubCode, enterpriseCode),
        this.layerListService.getLayerFields(this.layerCode, this.layerSubCode),
        this.extMgntService.getListEnterprisesGroupCode(this.layerCode, this.layerSubCode, "", enterpriseCode)
      ).subscribe(values => {
        const listEvalType: any = [];
        const dictExtendInfoData: any = {};
        const cleanerProdList = values[1] as ApiReturnModel;
        if (cleanerProdList.code == 0) {
          if(cleanerProdList.data.length == 0){
            this.basicService.backToPreviousPage(`data-management/extended/${this.layerSubCode}`);
          }
          for (let item of cleanerProdList.data) {
            listEvalType.push({ id: item.id, name: item.evaluationType.name });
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
          this.curEvalType = dictExtendInfoData[currentId]['evaluationType']['name'];
        }
      }), error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      };
      // this.getDetail$.unsubscribe();
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  back() {
    this.router.navigate([`data-management/extended/${this.layerCode}`]);
    // this.basicService.backToPreviousPage(`data-management/extended/${this.layerCode}`);
  }
  //#region Function UI
  onSelectTime($event) {
    let selctionItem = $event.data;
    this.selectionEvalType = true;
    this.curId = selctionItem.id;
    this.curEvalType = this.dictExtendInfoData[selctionItem.id]['evaluationType']['name'];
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
    this.router.navigate([`data-management/extended/${this.layerCode}/createByCode/${this.enterpriseCode}`]);
  }
  updateLink() {
    if(this.listEvalType.length == 0) return;
    this.router.navigate([`data-management/extended/${this.layerCode}/update/${this.curId}`]);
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
    try {
      this.extMgntService.deleteData(this.layerCode, this.layerSubCode, event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('extended-management-delete-success'));
          this.curEvalType = "";
          this.getListData(this.layerCode, this.layerSubCode, "", this.enterpriseCode);
          this.getExtendLayerByCode(this.layerCode, this.layerSubCode, this.enterpriseCode);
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
    try {
      this.extMgntService.getBaseEntByCode(code).subscribe(rs => {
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
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  getExtendLayerByCode(layerCode: string, layerSubCode: string, code: string) {
    this.listEvalType = [];
    this.dictExtendInfoData = {};
    try {
      this.extMgntService.getExtendLayerByCode(layerCode, layerSubCode, code).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // this.listExtendInfoData = result.data;
          if(result.data.length == 0){
            this.basicService.backToPreviousPage(`data-management/extended/${this.layerSubCode}`);
          }
          for (let item of result.data) {
            this.listEvalType.push({ id: item.id, name: item.evaluationType.name });
            this.dictExtendInfoData[`${item.id}`] = item;
            this.getLayerFields(this.layerCode, this.layerSubCode, true);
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
  getLayerFields(layerCode, layerSubCode, flag) {
    if (flag) {
      this.allFields = [];
      this._returnData = {};
    }
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (flag) {
            this.allFields = result.data as LayerFieldsModel[];
            this.getCodeField();
            if (this.curId != null) {
              this.selectionEvalType = true;
              this._returnData = this.filterNotInputFields(this.allFields, this.dictExtendInfoData[this.curId]);
              this.curEvalType = this.dictExtendInfoData[this.curId]['time'];
            }
          } else {
          }
          // this.filterNotInputFields();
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
  getCodeField() {
    this.codeField = new LayerFieldsModel;
    for (let flds of this.allFields) {
      if (flds.code === "Code") this.codeField = flds;
    }
  }
  getListData(layerCode: string, layerSubCode: string, searchKey: string, code: string) {
    try {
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
          if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
        })
    } catch (error) {
      this.toast.error(error.statusText);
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
  loadObjClassData(){
    try {
      this.extendedDataService.getExtendedObjClassByCode(this.layerCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.currentLayer = result.data[0] as LayerListModel;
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
}
