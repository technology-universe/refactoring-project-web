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

  fileCode: string;
  fileName: string;
  yearReport: number;
  checklist:any[];
  code:string;
  @ViewChild('saveSampleModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  // actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string;
  permissionObjId: string;
  selectionYear: number = null;
  selectionDistrict: string = null;
  businessCode:string
  districtName:any;
  years: any[] = [];
  constructor(public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal,
    private reported: ReportService,
    private authService: AuthService,
  ) {
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {
    this.years = this.getyear();
    this.checklist = [
      { id: 1, value: "6 Tháng", isSelected: false },
      { id: 2, value: "1 Năm", isSelected: false }
    ];
    this.loadListDistrict()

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
  onChangeYear($event) {
    this.yearReport = $event.target.value;


  }
  isDisabled(){
    if (this.yearReport == null && this.selectionDistrict == 'null' && this.businessCode == '') {
      return true
    }
    return false
  }

  clickLink() {
    // let form = this.actionFormGroup.value;
    let data = {
      fileCode: this.fileCode,
      fileName: this.fileName,
      yearReport: this.yearReport
    }
    // this.onClick.emit(data);

    this.modalReference.close();
  }

  open(code, name) {
    this.srcUrl = '';
    this.urlDelete = '';

    this.fileCode = code;
    this.fileName = name;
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
    // try {
    //   this.reported.getFile(this.srcUrl).subscribe(res => {
    //     var file = new File([res], this.fileName, { type: res.type });
    //     const url = window.URL.createObjectURL(file);
    //     var link = document.createElement('a');
    //     link.href = url;
    //     link.download = this.fileName;
    //     link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    //     setTimeout(() => {
    //       window.URL.revokeObjectURL(url);
    //       link.remove();
    //     }, 100
    //     )
    //   });
    // } catch (error) {
    //   this.toast.error(error.statusText);
    // }
    saveAs(this.srcUrl, this.fileName);
  }
  view() {
    let data = {
      fileCode: this.fileCode,
      fileName: this.fileName,
      yearReport: this.yearReport
    }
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
  getValue(){
    let data = this.checklist.filter(item => item.isSelected == true)
    console.log(data)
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
        if(error.statusText && error.statusText =="Unknown Error"){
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
}
