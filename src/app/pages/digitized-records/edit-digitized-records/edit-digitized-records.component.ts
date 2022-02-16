import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ModalChangeUrlComponent } from '../reused/modal-change-url/modal-change-url.component';
import { DataOld, department } from '../share/modal/model';
import { ServiceDigitizedRecordsService } from '../share/service/service-digitized-records.service';

@Component({
  selector: 'edit-digitized-records',
  templateUrl: './edit-digitized-records.component.html',
  styleUrls: ['./edit-digitized-records.component.scss']
})
export class EditDigitizedRecordsComponent implements OnInit {
  departmentList: department[] = [];
  data: DataOld;
  id: string;
  fileUpload: any;
  totalDocs: number = 5;
  page: number = 1;
  pageSize: number = 8;
  textNumber: string;
  issuedDate: Date;
  expiredDate: Date;
  issuedAgency: string;
  idDoc: string
  businessCode: string;
  businessName: string;
  fileAttach: string;
  deparmantId: string;

  admstrProcedSector: any[] = [];
  admstrProcedSectorCode: string;
  years: any[] = [];

  isShowChemical: boolean = false;
  isShowEnegy: boolean = false;
  error: boolean = false;

  chemicalName: string = null;
  cas: string = null;
  chemicalFormula: string = null;
  chemicalProperties: string = null;
  supplier: string = null;
  area: number = null;
  totalLabors: number = null;
  yearJointKeyEnt: number = null;
  typeEnergy: string = null;
  auditingAuthority: string = null;
  name: string;
  type: string;
  fileUrl: string;
  isDisabledSubmitImport: boolean = true;
  searchKey: string = "";
  modalTitle: string = 'digitized-records_upload_file';
  title: string = "digitized-records_change_file_url";
  subTitle: string = "digitized-records_upload_file_url_new";
  // selectboxTitle: string = "search-widget-selectbox_title-department";
  @ViewChild(ModalChangeUrlComponent) modal: ModalChangeUrlComponent;

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    private service: ServiceDigitizedRecordsService,
    public translate: TranslateService,
    public routerService: Router,
    public router: ActivatedRoute
  ) {
    this.router.params.subscribe(data => {
      this.id = data.id;
    });

  }

  ngOnInit(): void {
    this.getListDepartment();
    this.years = this.getyear();
    this.getAdmstrProcedSector();
  }

  getListDepartment() {
    try {
      this.service.getListDepartment().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // let newArr = result.data;
          // let dataNull = {
          //   name: "--- Chọn phòng ban ---",
          //   code: ""
          // }
          // newArr.unshift(dataNull);
          this.departmentList = result.data;
          this.loadDataId();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  back() {
    window.history.back();
  }
  onChangeDepartment(e) {
    this.deparmantId = e.target.value

  }
  loadDataId() {
    try {
      this.service.getDataDetail(this.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // debugger
          this.data = result.data;
          this.idDoc = this.data?.code
          this.businessCode = this.data?.businessCode
          this.businessName = this.data?.businessName
          this.fileAttach = this.data?.fileName
          this.deparmantId = this.data?.department?.code
          this.fileUrl = this.data.fileURL;
          this.name = this.data?.name;
          this.type = this.data?.docType;
          this.issuedAgency = this.data?.issuedAgency;
          this.textNumber = this.data?.textNumber;
          this.expiredDate = this.data?.expiredDate;
          this.issuedDate = this.data?.issuedDate;
          this.chemicalName = this.data.chemicalName
          this.cas = this.data.CAS
          this.chemicalFormula = this.data.chemicalFormula
          this.chemicalProperties = this.data.chemicalProperties
          this.supplier = this.data.supplier
          this.area = parseInt(this.data.area)
          this.totalLabors = parseInt(this.data.totalLabors)
          this.yearJointKeyEnt = parseInt(this.data.yearJointKeyEnt)
          this.typeEnergy = this.data.typeEnergy
          this.auditingAuthority = this.data.auditingAuthority
          this.admstrProcedSectorCode = this.data?.admstrProcedSector?.code

          this.checkShowOrHiden();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  cancel() {
    window.history.back();

  }
  checkShowOrHiden() {
    this.isShowChemical = false;
    this.isShowEnegy = false;
    if (this.admstrProcedSectorCode == 'HOACH') {
      this.isShowChemical = true;
    }
    if (this.admstrProcedSectorCode == 'CTNLG') {
      this.isShowEnegy = true;
    }
  }
  getyear() {
    let startYear = 2000;
    var currentYear = new Date().getFullYear();
    var years = []
    for (var i = startYear; i <= currentYear; i++) {
      years.push(i);
    }
    years.sort(function (a, b) { return b - a });
    return years;
  }
  submit() {
    let data = {
      code: this.idDoc,
      name: this.name,
      businessName: this.businessName,
      businessCode: this.businessCode,
      fileURL: this.fileUrl,
      department: { code: this.deparmantId },
      docType: this.type,
      fileName: this.fileAttach,
      textNumber: this.textNumber,
      issuedDate: this.issuedDate,
      expiredDate: this.expiredDate,
      issuedAgency: this.issuedAgency,

      chemicalName: this.chemicalName,
      CAS: this.cas,
      chemicalFormula: this.chemicalFormula,
      chemicalProperties: this.chemicalProperties,
      supplier: this.supplier,
      area: this.area,
      totalLabors: this.totalLabors,
      yearJointKeyEnt: this.yearJointKeyEnt,
      typeEnergy: this.typeEnergy,
      auditingAuthority: this.auditingAuthority,
      admstrProcedSector: { code: this.admstrProcedSectorCode }
    }

    this.updateData(data);
  }
  onChangeAdmstrProcedSector(e) {
    // debugger
    this.isShowChemical = false;
    this.isShowEnegy = false;
    this.admstrProcedSectorCode = e.target.value;
    if (this.admstrProcedSectorCode == 'HOACH') {
      this.isShowChemical = true;
    }
    if (this.admstrProcedSectorCode == 'CTNLG') {
      this.isShowEnegy = true;
    }
  }
  updateData(data) {
    try {
      this.service.updateDataDetail(this.id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(result.message);
          window.history.back();

        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  updateURL(e) {
    this.fileUrl = e;
  }
  openModal() {

    this.modal.open(this.modalTitle, this.title, this.subTitle)
  }
  disabled() {
    if (this.idDoc && this.name && this.deparmantId && this.admstrProcedSectorCode) {
      return false
    }
    return true
  }
  onChangeYear($event) {
    this.yearJointKeyEnt = $event.target.value;
  }
  getAdmstrProcedSector() {
    try {
      this.service.getAdmstrProcedSector().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // let newArr = result.data;
          // let dataNull = {
          //   name: "--- Lĩnh vực ---",
          //   code: ""
          // }
          // newArr.unshift(dataNull);
          this.admstrProcedSector = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

}
