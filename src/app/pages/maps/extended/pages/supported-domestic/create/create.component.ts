import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router, NavigationEnd } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { ExtendedManagementService } from '../../../shared/services/extended-management.service';
import { BasicService } from '@core/services/basic/basic.service';
import { CapacityManagDomesticModel, BaseEntModel, SupportedDomesticModel } from '../../../shared/models/extended-data.model';
import { PopupEditorInputModel } from "@reused/shared/models/popup.model";
import { PopupConfig } from '@reused/shared/config/popup.config';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  _returnData: object = {};

  _codeFieldName: string = "";
  _codeFieldValue: string = "";
  _selectedCodeForCreate: string = "";

  _notShowingEditorFields: string[] = PopupConfig.notShowingExtendedFields;

  dataId: string = "";
  showingData: SupportedDomesticModel = new SupportedDomesticModel;
  currentObjFields: LayerFieldsModel[] = [];
  allBaseEntData: BaseEntModel[] = [];
  extendedCode: string = "";

  linkCode: string = "CapacityManagDomestic";
  listLinkData: CapacityManagDomesticModel[] = [];
  selectionLinkYear: number = 0;
  selectionLinkData: CapacityManagDomesticModel = new CapacityManagDomesticModel;
  linkObjFields: LayerFieldsModel[] = [];

  constructor(private extendedDataService: ExtendedDataService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private extendedManagementService: ExtendedManagementService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

  ngOnInit(): void {
    this.checkPageType();
    this.getListBaseEntByCode();
  }

  checkPageType(){
    if (this.dataId) {
      this.isCreatePage = false;
      this.extendedCode = window.location.pathname.replace("/data-management/extended/", "").replace("/update/"+this.dataId, "");
    }
    else {
      this.isCreatePage = true;
      this.extendedCode = window.location.pathname.replace("/data-management/extended/", "").replace("/create", "");
    }
    this.loadObjFieldsData();
  }

  loadObjFieldsData(){
    try {
      this.extendedDataService.getListObjFieldsByCode(this.extendedCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.currentObjFields = result.data;
          for (let item of this.currentObjFields){
            if (item.code == "Code") {
              this._codeFieldName = item.name;
              break;
            }
          }
          if (this.isCreatePage) {
            this.showingData = new SupportedDomesticModel;
            this.filterNotInputFields();
          }
          else {
            this.loadData(this.extendedCode, this.dataId);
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

  loadData(layerCode: string, id: string) {
    try {
      this.extendedDataService.getDetailById(layerCode, id).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this._codeFieldValue = this.showingData.code;
          this.filterNotInputFields();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.isShowLoading = false;
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.isShowLoading = false;
      this.toast.error(error.statusText);
    }
  }
  
  back(){
    this.routerService.navigate([`data-management/extended/${this.extendedCode}`], {queryParams: {}});
  }
  //#region baseEnt

  getListBaseEntByCode(){
    try {
      this.extendedManagementService.getAllBaseEnt().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allBaseEntData = result.data;
          console.log(this.allBaseEntData)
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

  onSelectionCode($event){
    this._selectedCodeForCreate = $event.data.code;
  }
  //#endregion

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
    if (this._notShowingEditorFields.includes(field.toLowerCase())) return false;
    else return true;
  }

  filterNotInputFields() {
    for (let field of this.currentObjFields){
      if (this.checkShowingField(field.code)) {
        if (field.dataType === "string") this._returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          seqNumber: field.seqNum,
          value: this.isCreatePage ? null : this.showingData[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : "",
          required: field.required ? field.required : 0
        } as PopupEditorInputModel;

        if (field.dataType === "ObjType" && field.componentUI == "Combobox(SingleChoice)") {
          let value;
          if (this.isCreatePage) value = null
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

        if (field.dataType.includes("List") && field.componentUI == "Combobox(MultiChoice)") {
          let value;
          if (this.isCreatePage)  {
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
            value: this.isCreatePage ? null : value,//dạng string[]
            apiUrl: field.apiURL ? field.apiURL : "",
            componentUi: field.componentUI ? field.componentUI : "",
            required: field.required ? field.required : 0
          } as PopupEditorInputModel;
        }
        
        if (field.dataType === "double" || field.dataType === "int") this._returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          seqNumber: field.seqNum,
          value:  this.isCreatePage ? null : this.showingData[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : "",
          required: field.required ? field.required : 0
        } as PopupEditorInputModel; 

        if (field.dataType === "Date" || field.dataType === "DateTime") this._returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          seqNumber: field.seqNum,
          value:  this.isCreatePage ? null : this.showingData[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : "",
          required: field.required ? field.required : 0
        } as PopupEditorInputModel; 
      }
    }
    console.log(this._returnData)
  }
  //#endregion

  dataProcessingForActionObj(data){
    let obj = {}
    for (const [key, value] of Object.entries(data)) {
      let _value = value as any
      if (_value.type == "ObjType" && _value.componentUi == "Combobox(SingleChoice)") {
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
      } else {
        obj[key] = _value.value;
      }
      //edit coordinates/district/ward
      if (key === "district"|| key === "shape") {
        obj["district"] = {
          code: _value.code
        };
      }
      if ( key === "ward") {
        obj["ward"] = {
          code: _value.code
        };
      }
      if ( key === "shape") {
        obj["shape"] = _value;
      }
    }

    return obj;
  }

  submit(){
    let data = this.dataProcessingForActionObj(this._returnData);
    data["status"] = 1;
    data["code"] = this.isCreatePage ? this._selectedCodeForCreate : this._codeFieldValue;
    
    if (this.isCreatePage) this.create(data)
    else this.update(this.dataId, data)
  }

  create(data){
    try {
      this.extendedDataService.createData(this.extendedCode, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("global_create_success"));
          this.back();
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
      this.extendedDataService.updateData(this.extendedCode, id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("global_update_success"));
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
}
