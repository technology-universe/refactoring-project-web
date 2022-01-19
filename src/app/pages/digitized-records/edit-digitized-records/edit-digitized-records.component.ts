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
  totalLabors: number;
  yearJointKeyEnt: number;
  typeEnergy: string;
  auditingAuthority: string;
  name: string;
  type: string;
  fileUrl: string;
  isDisabledSubmitImport: boolean = true;
  searchKey: string = "";
  modalTitle: string = 'digitized-records_upload_file';
  title: string = "digitized-records_change_file_url";
  subTitle: string = "digitized-records_upload_file_url_new";
  // scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  selectboxTitle: string = "search-widget-selectbox_title-department";
  @ViewChild(ModalChangeUrlComponent) modal: ModalChangeUrlComponent;

  // listData: DataOld[]=[];
  // objectData: any;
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
          let newArr = result.data;
          let dataNull = {
            name: "--- Chọn phòng ban ---",
            code: ""
          }
          newArr.unshift(dataNull);
          this.departmentList = newArr;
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
    // this.routerService.navigate(['/digitized-records'])
  }
  onChangeDepartment(e) {
    this.deparmantId = e.data.code

  }
  loadDataId() {
    try {
      this.service.getDataDetail(this.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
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
    // this.routerService.navigate(['/digitized-records'])

  }
  checkShowOrHiden(){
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
      area: this.area.toString(),
      totalLabors: this.totalLabors.toString(),
      yearJointKeyEnt: this.yearJointKeyEnt.toString(),
      typeEnergy: this.typeEnergy,
      auditingAuthority: this.auditingAuthority,
      admstrProcedSector: { code: this.admstrProcedSectorCode }
    }
    console.log(data)
    // let data = {
    //   code: this.idDoc,
    //   name: this.name,
    //   businessName: this.businessName,
    //   businessCode: this.businessCode,
    //   fileURL: this.fileUrl,
    //   department: { code: this.deparmantId },
    //   docType: this.type,
    //   fileName: this.fileAttach,
    //   textNumber: this.textNumber,
    //   issuedDate: this.issuedDate,
    //   expiredDate: this.expiredDate,
    //   issuedAgency: this.issuedAgency
    // }
    this.updateData(data);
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
  updateData(data) {
    try {
      this.service.updateDataDetail(this.id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(result.message);
          // this.service.shareData({id :this.id,...data})
          // this.routerService.navigate(['/digitized-records'])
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
  //         this.updateData()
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

}
