import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';


@Component({
  selector: 'sample-save-modal',
  templateUrl: './sample-save-modal.component.html',
  styleUrls: ['./sample-save-modal.component.scss']
})
export class SampleSaveModalComponent implements OnInit {

  // @Output() onClick = new EventEmitter<object>();
  @Input() size: string;
  isLoading: boolean = false;
  srcUrl: string = '';
  urlDelete: string;
  listIndustryCluster: any[] = [];
  fileCode: string;
  fileName: string;
  yearReport: number;
  checklist: any[];
  code: string;
  //show hiden
  // isShowDis:boolean

  @ViewChild('saveSampleModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  // actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string;
  permissionObjId: string;
  selectionYear: number = null;
  selectionDistrict: string = null;
  businessCode: string
  districtName: any;

  years: number[] = [];
  typeReport: any;
  // industryClusterCode: string;
  industryClusterTitle: string = "search-widget-selectbox-title-industry-cluster";
  constructor(public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal,
    private reported: ReportService,
    private authService: AuthService,
  ) {
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {
    this.years = this.getyear();

    this.loadListDistrict()
    this.getListIndCluster();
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
  refesCheckList(){
    this.checklist = [
      { id: 1, value: "6 tháng",code: "6MONTH", isSelected: false },
      { id: 2, value: "1 năm",code: "1YEAR", isSelected: false }
    ];
  }
  onChangeYear($event) {
    this.yearReport = $event.target.value;
  }
  isDisabled() {
    if (this.yearReport == null || this.typeReport == null ) {
      return true
    }
    if(this.fileCode == 'REPORT_INDUSTRIALCLUSTERS_001' && this.businessCode == null){
      return true
    }
    if(this.fileCode == 'REPORT_INDUSTRIALCLUSTERS_002' && this.businessCode == null){
      return true
    }
    if(this.fileCode == 'REPORT_INDUSTRIALCLUSTERS_003' && this.selectionDistrict == null){
      return true
    }
    // || this.industryClusterCode == null
    // this.selectionDistrict == null || this.businessCode == null ||
    return false
  }

  // clickLink() {
  //   // let form = this.actionFormGroup.value;
  //   let data = {
  //     fileCode: this.fileCode,
  //     fileName: this.fileName,
  //     yearReport: this.yearReport
  //   }
  //   // this.onClick.emit(data);

  //   this.modalReference.close();
  // }

  open(code, name) {
    this.srcUrl = '';
    this.urlDelete = '';
    this.refesCheckList()
    this.typeReport = null;
    this.selectionDistrict = null;
    // this.industryClusterCode = null;
    this.businessCode = null;
    this.yearReport = null;

    this.fileCode = code;
    this.fileName = name;
    // this.checkCode()
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      if (this.urlDelete) {
        this.delete();

      }
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      if (this.urlDelete) {
        this.delete();
      }
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }
  delete() {
    try {
      this.reported.deleteReport(this.urlDelete).subscribe(res => {
        let result = res as ApiReturnModel;
        if (result.code == 0) {
        }
        else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    }
    catch (error) {
      this.toast.error(error.statusText);
    }
  }
  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  close() {
    this.modalReference.close();
  }
  download() {
    saveAs(this.srcUrl, this.fileName);
  }
  view() {
    let data = {
      fileCode: this.fileCode,
      fileName: this.fileName,
      yearReport: this.yearReport,

      typeReport: this.typeReport,
      districtCode: this.selectionDistrict,
      // indClusCode: this.industryClusterCode,
      businessCode: this.businessCode,
    }
    // console.log(data)
    // return

    try {
      this.reported.getReportSample(data).subscribe(res => {
        let result = res as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.url) {
            this.isLoading = true;
            let url = result.data.url;
            this.urlDelete = result.data.url;
            this.srcUrl = this.reported.viewReport(url);
          }
        }
        else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    }
    catch (error) {
      this.toast.error(error.statusText);
    }

  }
  contentLoaded() {
    this.isLoading = false;
  }
  isAllSelected(item) {
    this.checklist.forEach(val => {
      if (val.id == item.id) val.isSelected = !val.isSelected;
      else {
        val.isSelected = false;
      }
      this.getValue()
    });
  }
  getValue() {
    let data = this.checklist.filter(item => item.isSelected == true)
    if(data){
      this.typeReport= data[0]?.code
      // console.log(this.typeReport)
    }

  }

  loadListDistrict() {
    try {
      this.reported.getListDistrict("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.districtName = result.data;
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
  getListIndCluster() {
    try {
      this.reported.getIndClus().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listIndustryCluster = result.data;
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
  onChangeDistrict(event) {
    this.selectionDistrict = event.target.value;
    console.log(this.selectionDistrict)
    // if (this.selectionDistrict == 'null') {
    //   this.selectionDistrict = null;
    // }
  }
  onSelectIndustryCluster($event) {
    this.businessCode = $event.data.code;
    console.log(this.businessCode)
  }
  // check show or hiden
  // checkCode(){
  //   if(this.fileCode == 'REPORT_INDUSTRIALCLUSTERS_001'){

  //   }
  // }
}
