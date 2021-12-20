import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { DataOld, department } from '../share/modal/model';
import { ServiceDigitizedRecordsService } from '../share/service/service-digitized-records.service';

@Component({
  selector: 'app-create-digitized-record',
  templateUrl: './create-digitized-record.component.html',
  styleUrls: ['./create-digitized-record.component.scss']
})
export class CreateDigitizedRecordComponent implements OnInit {
  departmentList: department[] = [];
  data: DataOld;
  fileUpload:any;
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
  // code:string;
  name: string;
  type: string;
  fileUrl: string;

  searchKey: string = "";

  selectboxTitle: string = "search-widget-selectbox_title-department";

  listData: any;
  objectData: any;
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

  ngOnInit(): void {
    this.getListDepartment();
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
  back() {
    this.routerService.navigate(['/digitized-records'])
  }
  onChangeDepartment(e) {

  }


  cancel() {
    this.routerService.navigate(['/digitized-records'])

  }

  submit() {
    this.upload();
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
    // try {
    //   this.service.updateDataDetail(this.id, data).subscribe(rs => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this.toast.success(result.message);
    //     } else {
    //       if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //     }
    //   }, error => {
    //     if (error.statusText && error.statusText == "Unknown Error") {
    //       this.toast.error(this.translate.instant("globle_system_error"))
    //     }
    //     else this.toast.error(error.statusText);

    //   })
    // } catch (error) {
    //   this.toast.error(error.statusText);
    // }
  }
  onFileSelected($event) {

    if (this.fileUpload) this.fileUpload = null;

    this.fileUpload = $event.target.files[0];
    if (this.fileUpload.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      // this.isDisabledSubmitImport = false;
    }
    else {
      this.toast.error(this.translate.instant("editor-widget-import_invalid_file"));
      // this.isDisabledSubmitImport = true;
    }

    var fileName = this.fileUpload.name;
    var nextSibling = $event.target.nextElementSibling;
    nextSibling.innerText = fileName;

  }
  upload() {

    try {
      this.service.uploadFile(this.fileUpload).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          console.log(result.data)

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
}
