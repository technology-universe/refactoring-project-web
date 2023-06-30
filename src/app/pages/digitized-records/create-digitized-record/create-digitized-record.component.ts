import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ModalChangeUrlComponent } from '../reused/modal-change-url/modal-change-url.component';
import { DataOld, department } from '../share/modal/model';
import { ServiceDigitizedRecordsService } from '../share/service/service-digitized-records.service';

@Component({
  selector: 'app-create-digitized-record',
  templateUrl: './create-digitized-record.component.html',
  styleUrls: ['./create-digitized-record.component.scss']
})
export class CreateDigitizedRecordComponent implements OnInit {
  departmentList: department[] = [];
  fileUpload: any;
  id: string;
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
  chemicalName: string;
  cas: string;
  chemicalFormula: string;
  chemicalProperties: string;
  supplier: string;
  area: number;
  totalLabors: string;
  yearJointKeyEnt: number;
  typeEnergy: string;
  auditingAuthority: string;
  name: string;
  type: string;
  fileUrl: string;
  departmentCode: string;

  searchKey: string = "";

  selectboxTitle: string = "search-widget-selectbox_title-department";

  modalTitle: string = 'digitized-records_upload_file';
  title: string = "digitized-records_upload_file";
  subTitle: string = "digitized-records_choice_upload_file";


  @ViewChild(ModalChangeUrlComponent) modal: ModalChangeUrlComponent;
  @ViewChild('departmentSelectboxId') _selectboxDepartment: SelectboxWSearchComponent;
  @ViewChild('fieldSelectboxId') _selectboxField: SelectboxWSearchComponent;

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    private service: ServiceDigitizedRecordsService,
    public translate: TranslateService,
    public routerService: Router,
    public activatedRoute: ActivatedRoute,
  ) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.departmentCode = data.departmentCode ? data.departmentCode : "";
      this.admstrProcedSectorCode = data.admstrProcedSectorCode ? data.admstrProcedSectorCode : "";
      this.businessCode = data.businessCode ? data.businessCode : "";
    })
  }

  ngOnInit() {
    this.years = this.getyear();
    this.getListDepartment();
    this.getAdmstrProcedSector();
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
  getListDepartment() {
    this.service.getListDepartment().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let newArr = result.data;
        let dataNull = {
          name: "--- Chọn phòng ban ---",
          code: ""
        }
        newArr.unshift(dataNull);
        this.departmentList = newArr;
        
        if (this.departmentCode !== "") {
          let departmentItem = this.departmentList.find((e) => e.code === this.departmentCode);
          this._selectboxDepartment.selectedRow(departmentItem);
        }

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getAdmstrProcedSector() {
    this.service.getAdmstrProcedSectorByDeparmentCode(this.departmentCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let newArr = result.data;
        let dataNull = {
          name: "--- Lĩnh vực ---",
          code: ""
        }
        newArr.unshift(dataNull);
        this.admstrProcedSector = newArr;
        
        if (this.admstrProcedSectorCode !== "") {
          let admstrProcedSectorItem = this.admstrProcedSector.find((e) => e.code === this.admstrProcedSectorCode);
          this._selectboxField.selectedRow(admstrProcedSectorItem);
        }

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  onChangeAdmstrProcedSector(e) {
    this.isShowChemical = false;
    this.isShowEnegy = false;
    this.admstrProcedSectorCode = e.data.code;
    if (this.admstrProcedSectorCode == 'HOACH') {
      this.isShowChemical = true;
    }
    if (this.admstrProcedSectorCode == 'CTNLG') {
      this.isShowEnegy = true;
    }
  }
  back() {
    window.history.back();

  }
  onChangeDepartment(e) {
    this.deparmantId = e.data.code;
    this.departmentCode = e.data.code;
    this._selectboxField.refresh();
    this.getAdmstrProcedSector();
  }
  onChangeYear($event) {
    this.yearJointKeyEnt = $event.target.value;
  }
  cancel() {
    window.history.back();


  }

  submit() {
    let pattern = /\.|\,/;
    if (pattern.test(this.totalLabors)) {
      this.error = true;
      return
    }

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
      supplier: (this.supplier) ? this.supplier : null,
      area: (this.area) ? this.area.toString() : null,
      totalLabors: (this.totalLabors) ? this.totalLabors.toString() : null,
      yearJointKeyEnt: this.yearJointKeyEnt,
      typeEnergy: this.typeEnergy,
      auditingAuthority: this.auditingAuthority,
      admstrProcedSector: { code: this.admstrProcedSectorCode }
    }
    this.createDigitized(data);

  }
 
  createDigitized(data) {
    this.service.createOldFile(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(result.message);
        window.history.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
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
}
