import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { ExtendedManagementService } from '../../../shared/services/extended-management.service';
import { BasicService } from '@core/services/basic/basic.service';
import { BaseEntModel, EnterpriseDpiModel, ObjFieldModel } from '../../../shared/models/extended-data.model';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {

  dataId: string = "";
  showingData: EnterpriseDpiModel = new EnterpriseDpiModel;
  currentObjFields: ObjFieldModel[] = [];
  baseEntsData: BaseEntModel[] = [];
  extendedCode: string = "";

  isShowLoading: boolean = false;

  constructor(private extendedDataService: ExtendedDataService, private extendedManagementService: ExtendedManagementService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService) { 
    this.activatedRoute.params.subscribe(params => {
      this.dataId = params.id;
      this.extendedCode = window.location.pathname.replace("/data-management/extended/", "").replace("/detail/"+this.dataId, "");
    })
  }

  ngOnInit(): void {
    this.loadData(this.extendedCode, this.dataId);
  }

  loadData(layerCode: string, id: string) {
    try {
      this.extendedDataService.getDetailById(layerCode, id).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.loadObjFieldsData();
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

  getBaseEntByCode(code: string){
    try {
      this.extendedManagementService.getBaseEntByCode(code).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.baseEntsData.push(result.data);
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

  loadObjFieldsData(){
    try {
      this.extendedDataService.getListObjFieldsByCode(this.extendedCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.currentObjFields = result.data;
          console.log(this.currentObjFields)
          this.setValue();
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

  setValue(){
    for (let item of this.currentObjFields){
      for (const [key, value] of Object.entries(this.showingData)) {
        if (item.code.toLowerCase() === key.toLowerCase()) item.value = value;
      }
    }
  }

  renderTableNameByCode(code: string) {
    let objField = new ObjFieldModel;
    for (let field of this.currentObjFields){
      if (field.code.toLowerCase() === code.toLowerCase()) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  isShowData(key: string){
    let showingData = ["Name", "Address", "Code", "PhoneNumber", "Email", "Note", "LegalRep", "AbbrName", "CharterCapital", "MainSector", "EnterpriseStatus", "EstablishYear", "RegistrationChange", "Group", "Type", "EnterpriseType", "NumberOfLabor"];
    if (showingData.includes(key)) return true;
    else return false;
  }

  checkType(data){
    return typeof data;
  }

  formatDateTime(datetime: string){
    let data = Basic.formatDateTime(datetime);
    let date = data.split(" ");
    if (date.length == 1) return date[0];
    else return date[1]
  }

  back(){
    // this.routerService.navigate([`data-management/extended/${this.extendedCode}`], {queryParams: {}});
    this.basicService.backToPreviousPage(`data-management/extended/${this.extendedCode}`);
  }

}
