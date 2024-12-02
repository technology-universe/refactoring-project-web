import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { Basic } from '@core/lib/basic';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { BPCertModel } from '@app/pages/major-handling/shared/models/certificate.model';
import { CertificateService } from '@app/pages/major-handling/shared/services/certificate.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  //#region Binding

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  code: string = 'PBCertLog';
  subCode: string = '';
  objFields: ObjectFieldModel[] = [];
  PBCerfiticateObjFields: ObjectFieldModel[] = [];
  dataId: string = '';
  showingData: any;

  //#endregion

  //#region Constructor

  constructor(
    private mainService: MainService,
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private toast: ToastrService,
    private basicService: BasicService,
    private certService: CertificateService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Hook

  ngOnInit(): void {
    this._loadData(this.dataId);
    this._loadCertificateObjFields();
  }

  //#endregion

  //#region Event

  //#endregion

  //#region Remote

  private _loadData(id: string) {
    this.certService.readLicenseHistory(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this._loadObjFields();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  private _loadObjFields() {
    this.mainService.getListObjFields(this.code, this.subCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
          this.setValue();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  private _loadCertificateObjFields() {
    this.mainService.getListObjFields('PBCertificate', '', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.PBCerfiticateObjFields = result.data.filter((item) =>
            item?.code?.toLowerCase()?.startsWith('cert')
          );
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  //#endregion

  //#region Operator

  setValue() {
    for (let item of this.objFields) {
      for (const [key, value] of Object.entries(this.showingData)) {
        if (item.code.toLowerCase() === key.toLowerCase()) item.value = value;
      }
    }
  }

  renderTableNameByCode(code: string) {
    let objField = new ObjectFieldModel();
    for (let field of this.objFields) {
      if (field.code.toLowerCase() === code.toLowerCase()) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  back() {
    this.basicService.backToPreviousPage(`maps/certificate-log`);
  }

  formatDateTime(date: string) {
    return Basic.formatDateTime(date);
  }

  filterObjFields(objFields) {
    return Basic.filterObjFields(objFields, ObjectFieldShowType.View);
  }

  //#endregion
}
