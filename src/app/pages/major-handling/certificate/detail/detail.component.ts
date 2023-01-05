import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { BPCertModel } from '../../shared/models/certificate.model';
import { ObjectFieldModel, BaseEntModel } from '@app/shared/models/main.model';
import { Basic } from '@core/lib/basic';
import { CertificateService } from '../../shared/services/certificate.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  code: string = "PBCertificate";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  dataId: string = "";
  showingData: BPCertModel = new BPCertModel;
  basicFields: string[] = ["CertType", "CertNumber", "CertAuthority", "CertIssuedDate", "CertExpDate", "ActType", "Active", "Status"];
  entFields: string[] = ["BusinessCode", "Name", "AbbrName", "Address", "PhoneNumber", "Email", "LegalRep"];

  constructor(private mainService: MainService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private certService: CertificateService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

    ngOnInit(): void {
      this.loadData(this.dataId);
    }
  
    loadData(id: string) {
      this.certService.readPBCert(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.loadObjFields();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }
  
    loadObjFields(){
      this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
          this.setValue();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }

    setValue(){
      for (let item of this.objFields){
        for (const [key, value] of Object.entries(this.showingData)) {
          if (item.code.toLowerCase() === key.toLowerCase()) item.value = value;
        }
      }
    }
  
    renderTableNameByCode(code: string) {
      let objField = new ObjectFieldModel;
      for (let field of this.objFields){
        if (field.code.toLowerCase() === code.toLowerCase()) {
          objField = field;
          break;
        }
      }
      if (objField.name) return objField.name;
      else return code;
    }

    checkToShow(type: string, field: string) {
      if (type == "ent") {
        if (this.entFields.includes(field)) return true;
        else return false;
      } 
      if (type == "basic") {
        if (this.basicFields.includes(field)) return true;
        else return false;
      }
    }
  
    back(){
      this.basicService.backToPreviousPage(`major-handling/certificate`);
    }

    formatDateTime(date: string) {
      return Basic.formatDateTime(date);
    }
}
