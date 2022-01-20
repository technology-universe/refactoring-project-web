import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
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
  // data: DataOld;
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

  //show hiden
  isShowChemical: boolean = false;
  isShowEnegy: boolean = false;
  error: boolean = false;
  // chemical
  chemicalName: string;
  cas: string;
  chemicalFormula: string;
  chemicalProperties: string;
  //enegy
  supplier: string;
  area: number;
  totalLabors: string;
  yearJointKeyEnt: number;
  typeEnergy: string;
  auditingAuthority: string;
  // code:string;
  name: string;
  type: string;
  fileUrl: string;

  searchKey: string = "";

  selectboxTitle: string = "search-widget-selectbox_title-department";

  modalTitle: string = 'digitized-records_upload_file';
  title: string = "digitized-records_upload_file";
  subTitle: string = "digitized-records_choice_upload_file";
  // listData: any;
  // objectData: any;

  @ViewChild(ModalChangeUrlComponent) modal: ModalChangeUrlComponent;

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    private service: ServiceDigitizedRecordsService,
    public translate: TranslateService,
    public routerService: Router,
    // public router: ActivatedRoute
  ) {
    // this.router.params.subscribe(data => {
    //   this.id = data.id;
    // });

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
    try {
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

  // new 
  getAdmstrProcedSector() {
    try {
      this.service.getAdmstrProcedSector().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result.data)
          let newArr = result.data;
          let dataNull = {
            name: "--- Lĩnh vực ---",
            code: ""
          }
          newArr.unshift(dataNull);
          this.admstrProcedSector = newArr;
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

    // this.routerService.navigate(['/digitized-records'])
  }
  onChangeDepartment(e) {
    // console.log(e)
    this.deparmantId = e.data.code
  }
  onChangeYear($event) {
    this.yearJointKeyEnt = $event.target.value;
  }
  cancel() {
    window.history.back();

    // this.routerService.navigate(['/digitized-records'])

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
      supplier: this.supplier,
      area: this.area.toString(),
      totalLabors: this.totalLabors.toString(),
      yearJointKeyEnt: this.yearJointKeyEnt,
      typeEnergy: this.typeEnergy,
      auditingAuthority: this.auditingAuthority,
      admstrProcedSector: { code: this.admstrProcedSectorCode }
    }
    // console.log(data)
    this.createDigitized(data);

  }
  // onFileSelected($event) {

  //   if (this.fileUpload) this.fileUpload = null;

  //   this.fileUpload = $event.target.files[0];
  //   if (this.fileUpload.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
  //     this.isDisabledSubmitImport = false;
  //   }
  //   else {
  //     this.toast.error(this.translate.instant("editor-widget-import_invalid_file"));
  //     this.isDisabledSubmitImport = true;
  //   }

  //   var fileName = this.fileUpload.name;
  //   var nextSibling = $event.target.nextElementSibling;
  //   nextSibling.innerText = fileName;

  // }
  // upload() {
  //   try {
  //     this.service.uploadFile(this.fileUpload).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         let data: fileUpload = result.data[0];
  //         // console.log(result.data);
  //         this.fileUrl = data.downloadFileURI;
  //         this.createDigitized();
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //       }
  //     }, error => {
  //       if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
  //       else this.toast.error(error.statusText);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }
  createDigitized(data) {

    try {
      this.service.createOldFile(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(result.message);
          window.history.back();

          // this.routerService.navigate(['/digitized-records'])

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
}
