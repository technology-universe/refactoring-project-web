import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import {
  ModalDismissReasons,
  NgbDropdown,
  NgbModal,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { saveAs } from 'file-saver';
import { MainService } from '@app/core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';

@Component({
  selector: 'sample-save-modal',
  templateUrl: './sample-save-modal.component.html',
  styleUrls: ['./sample-save-modal.component.scss'],
  providers: [NgbDropdown],
})
export class SampleSaveModalComponent implements OnInit {
  layerCode: string = 'SampleReportRes';
  layerSubCode: string = '';
  objFields: ObjectFieldModel[] = [];
  isCreatePage: boolean = true;

  _returnData: object = {};
  _notShowingEditorFields: string[] = [];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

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

  @ViewChild('saveSampleModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  isCreateModal: boolean = true;
  actionType: string;
  permissionObjId: string;
  selectionYear: number = null;
  selectionDistrict: string = null;
  businessCode: string;
  districtName: any;

  years: number[] = [];
  typeReport: any;
  industryClusterTitle: string =
    'search-widget-selectbox-title-industry-cluster';

  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private reported: ReportService,
    private authService: AuthService,
    private mainService: MainService
  ) {
    if (!this.size) this.size = 'lg';
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {
    this.years = this.getyear();
    this.loadListDistrict();
    this.getListIndCluster();
  }

  loadObjFields(requiredColumn) {
    if (!requiredColumn) {
      this.objFields = [];
      this.filterNotInputFields();
      return;
    }
    let showField = requiredColumn.split(';').filter((item) => item !== '');
    this.mainService
      .getListObjFields(this.layerCode, this.layerSubCode, '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = [...result.data];
            let tempList = [];
            showField.forEach((code) => {
              tempList = tempList.concat(
                this.objFields.filter((item) => item.code === code)
              );
            });
            this.objFields = [...tempList];
            this.filterNotInputFields();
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

  //#region Auto Form
  onFormChange($event) {
    this._returnData = $event;
  }

  filterNotInputFields() {
    let data = null;
    this._returnData = AutoFormProcess.FormatToShowing(
      data,
      this.isCreatePage,
      this.objFields,
      this._notShowingEditorFields
    );
  }
  //#endregion

  getyear() {
    let startYear = 2000;
    var currentYear = new Date().getFullYear();
    var years = [];
    for (var i = startYear; i <= currentYear; i++) {
      years.push(i);
    }
    years.sort(function (a, b) {
      return b - a;
    });
    return years;
  }

  refesCheckList() {
    this.checklist = [
      { id: 1, value: '6 tháng', code: '6MONTH', isSelected: false },
      { id: 2, value: '1 năm', code: '1YEAR', isSelected: false },
    ];
  }

  onChangeYear($event) {
    this.yearReport = $event.target.value;
  }

  isDisabled() {
    if (this.yearReport == null || this.typeReport == null) {
      return true;
    }
    if (
      this.fileCode == 'REPORT_INDUSTRIALCLUSTERS_001' &&
      this.businessCode == null
    ) {
      return true;
    }
    if (
      this.fileCode == 'REPORT_INDUSTRIALCLUSTERS_002' &&
      this.businessCode == null
    ) {
      return true;
    }
    if (
      this.fileCode == 'REPORT_INDUSTRIALCLUSTERS_003' &&
      this.selectionDistrict == null
    ) {
      return true;
    }
    return false;
  }

  open(code, name, requiredColumn) {
    this.srcUrl = '';
    this.urlDelete = '';
    this.refesCheckList();
    this.typeReport = null;
    this.selectionDistrict = null;
    this.businessCode = null;
    this.yearReport = null;

    this.fileCode = code;
    this.fileName = name;
    this.loadObjFields(requiredColumn);

    this.isLoading = false;
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        if (this.urlDelete) {
          this.delete();
        }
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        if (this.urlDelete) {
          this.delete();
        }
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  delete() {
    this.reported.deleteReport(this.urlDelete).subscribe(
      (res) => {
        let result = res as ApiReturnModel;
        if (result.code != 0 && !this.authService.checkInvalidResponse(result))
          this.toast.error(result.message);
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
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
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );

    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      let getValueByKey = (key) => (data[key] ? data[key] : null);
      data['FileCode'] = this.fileCode;
      data['FileName'] = this.fileName;
      data['YearReport'] = getValueByKey('YearReport');

      this.viewReportSample(data);
    } else {
      AutoFormProcess.showFieldErrors(
        requirementData,
        this.toast,
        this.translate
      );
    }
  }

  viewReportSample(data) {
    this.isLoading = true;
    this.reported.getReportSample(data).subscribe(
      (res) => {
        let result = res as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.url) {
            let url = result.data.url;
            this.urlDelete = result.data.url;
            this.srcUrl = this.reported.viewReport(url);
          }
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

  contentLoaded() {
    this.isLoading = false;
  }

  isAllSelected(item) {
    this.checklist.forEach((val) => {
      if (val.id == item.id) val.isSelected = !val.isSelected;
      else {
        val.isSelected = false;
      }
      this.getValue();
    });
  }

  getValue() {
    let data = this.checklist.filter((item) => item.isSelected);
    if (data) {
      this.typeReport = data[0]?.code;
    }
  }

  loadListDistrict() {
    this.reported.getListDistrict('').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.districtName = result.data;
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

  getListIndCluster() {
    this.reported.getIndClus().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listIndustryCluster = result.data;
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

  onChangeDistrict(event) {
    this.selectionDistrict = event.target.value;
  }

  onSelectIndustryCluster($event) {
    this.businessCode = $event.data.code;
  }

  exportFile(fileType: 'Word' | 'Excel') {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );

    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      let getValueByKey = (key) => (data[key] ? data[key] : null);
      data['FileCode'] = this.fileCode;
      data['FileName'] = this.fileName;
      data['YearReport'] = getValueByKey('YearReport');
      data['ExportType'] = fileType;

      this.reported.exportFile(data).subscribe(
        (res: ApiReturnModel) => {
          const url = res?.data?.url;
          if (url) {
            const fileUrl = this.reported.viewReport(url);
            saveAs(
              fileUrl,
              res?.data?.name ??
                (this.fileName + fileType === 'Word' ? '.docx' : '.xlsx')
            );
          } else {
            this.toast.error(res.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
    } else {
      AutoFormProcess.showFieldErrors(
        requirementData,
        this.toast,
        this.translate
      );
    }
  }
}
