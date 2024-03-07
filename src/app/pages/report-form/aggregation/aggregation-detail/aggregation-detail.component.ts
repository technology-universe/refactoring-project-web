import { Component, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, Router } from "@angular/router";

import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { SampleSaveModalComponent } from '../sample-save-modal/sample-save-modal.component';
import { ViewSampleComponent } from '../view-sample/view-sample.component';
import { ApiReturnModel, ListPagingModel } from '@app/shared/models/global.model';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'app-aggregation-detail',
  templateUrl: './aggregation-detail.component.html',
  styleUrls: ['./aggregation-detail.component.scss']
})
export class AggregationDetailComponent implements OnInit {

  dataTable = [];
  allDataTable = [];
  dataTableFilter = [];
  filterData = [];

  boolen = false;
  objectData = ["businessName", "valueField"];
  page: number = 1;
  pageSize: number = 10;
  collectionSize: number = 0;
  size = 'lg';
  src: any;
  searchKey: string = "";
  sort: string = "desc";
  sortBy: string = "createdAt";

  disableAggregate: boolean = true;
  reportTemplateCode: string = '';
  reportFormTypeCode: string = '';
  businessCodeArr: string = '';
  dsHeader: any = [];
  dsValue: any = [];
  ds: any = [];

  objFields: ObjectFieldModel[] = [];
  _notShowingEditorFields: string[] = [
    'code',
    'businesscode',
    'reporttype',
    'periodcode',
    'reporttemplatecode',
    'objclassitdcode',
    'reportformtypecode',
  ];

  scrollbarBody: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(SampleSaveModalComponent) saveModal;
  @ViewChild(ViewSampleComponent) ViewSampleModal;

  constructor(
    private reported: ReportService,
    public toast: ToastrService,
    public basicService: BasicService,
    private authService: AuthService,
    public translate: TranslateService,
    public activatedRoute: ActivatedRoute,
    private _dynamicService: DynamicService,
    private _layerListService: LayerListService) {
    this.activatedRoute.queryParams.subscribe(params => {
      this.reportTemplateCode = '';
      this.businessCodeArr = '';
      this.reportTemplateCode = params.reportTemplateCode;
      this.businessCodeArr = params.businessCodeArr;
      this.reportFormTypeCode = params.reportFormTypeCode;
    });
  }

  public ngOnInit() {
    if (!this.reportFormTypeCode) {
      this.getBusinessList();
      this.getAggregationDetail();
    } else {
      this._loadObjFields();
    }
  }

  openModal(code, name) {
    this.saveModal.open(code, name);
  }

  getBusinessList() {
    this.disableAggregate = false;
    this.reported.getBusinessList('code', 'asc', '', this.reportTemplateCode).subscribe(res => {
      if (res.code == 0) {
        this.allDataTable = res.data;
        this.dataTableFilter = this.allDataTable;
        this.changePage();
      }
      else {
        if (!this.authService.checkInvalidResponse(res)) this.toast.error(res.message);
      }
    }, error => {
      this.toast.error(error.message);
    });
  }

  getAggregationDetail() {
    if(!this.businessCodeArr) {
      this.businessCodeArr = '';
    }
    this.reported.getAggregationDetail('code', 'asc', '', this.reportTemplateCode, this.businessCodeArr).subscribe(res => {
      if (res.code == 0) {
        this.allDataTable = res.data;
        this.dataTableFilter = this.allDataTable;
        this.convertDatasource();
      }
      else {
        if (!this.authService.checkInvalidResponse(res)) this.toast.error(res.message);
      }
    }, error => {
      this.toast.error(error.message);
    });
  }

  detailSample(data) {
    this.ViewSampleModal.open(data);
  }

  changePage() {
    if (!this.reportFormTypeCode) {
      this.collectionSize = this.dataTableFilter.length;
      this.dataTable = this.dataTableFilter.map((user, i) => ({ id: i + 1, ...user }))
        .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
    } else {
      this.getDynamicBusinessList();
    }
  }

  search(event) {
    let a = decodeURI(event.search_string);

    if (this.reportFormTypeCode) {
      this.page = 1
      this.searchKey = a;
      this.getDynamicBusinessList();
      return;
    }

    let sear = a.trim().toLowerCase();
    if (a == '') {
      this.dataTableFilter = this.allDataTable;
    }
    else {
      this.filterData = this.allDataTable.filter(x => {
        let rows = x;
        for (const row of rows) {
          for (let key of this.objectData) {
            let cell = row[key];
            if (cell != null) {
              let cell = row[key].toString().toLowerCase()
              if (cell.includes(sear)) {
                return row
              }
            }
          }
        }
      });
      this.dataTableFilter = this.filterData;
    }
    this.changePage();
  }

  getBusinessSubmittedList(row) {
  }

  choseReportAggregation(row) {
  }

  onCheckValue(row, checkValue) {
  }

  isCheckValue(val) {
  }

  aggregateDownloadFile(type) {
    if(!this.businessCodeArr) {
      this.businessCodeArr = '';
    }
    if (!type || type == '') {
      type = 'doc';
    }
    this.disableAggregate = false;
    this.reported.getAggregationFile('code', 'asc', '', this.reportTemplateCode, type, this.businessCodeArr).subscribe(res => {
      var blobURL = URL.createObjectURL(res);
      window.open(blobURL);
    }, error => {
      this.toast.error(error.message);
    });
  }

  back() {
    this.basicService.backToPreviousPage('');
  }

  convertDatasource() {
    let obj: any = {};
    let obj1: any = {};
    this.dsValue = [];
    this.dsHeader = [];
    for (let i = 0; i < this.dataTableFilter.length; i++) {
      // get value
      obj1 = {};
      //obj1.businessCode = this.dataTableFilter[i][0].businessCode;
      obj1["00businessName"] = this.dataTableFilter[i][0].businessName;
      this.dataTableFilter[i].forEach(e => {
        obj1[e.nameFieldCode.toString()] = e.valueField;
        // get header
        if (i == 0) {
          obj = {};
          obj.nameField = e.nameField;
          obj.nameFieldCode = e.nameFieldCode;
          
          this.dsHeader.push(obj);
        }
      });
      this.dsValue.push(obj1);
      this.dsHeader.sort((a, b) => (a.nameFieldCode < b.nameFieldCode) ? -1 : 1);
      this.dsValue.sort((a, b) => (a.nameFieldCode < b.nameFieldCode) ? -1 : 1);
    }
   
    // let obj3: any = {};
    // for (let i = 0; i < this.dsHeader.length; i++) {
    //   for (let j = 0; j < this.dataTableFilter.length; j++) {
    //     // add tên doanh nghiệp
    //     this.dataTableFilter[j].sort((a, b) => (a.nameFieldCode < b.nameFieldCode) ? -1 : 1);
    //     this.dataTableFilter[j].forEach(e => {
    //       if (e.nameFieldCode == this.dsHeader[i].nameFieldCode) {
    //         obj3.value = e.valueField;
    //       }
    //     });
        
    //   }
    // }
  }

  getDynamicBusinessList() {
    this.disableAggregate = false;
    const businessCodeArrQuery = this.businessCodeArr ? 'businessCode__il__' + this.businessCodeArr?.replace(',', ';') : '';
    this._dynamicService.getListPagingObject(this.page, this.pageSize, 'code', 'asc', 'InformationReport', '', '', this.searchKey, { reportTemplateCode: this.reportTemplateCode, advancedFilter: businessCodeArrQuery }).subscribe(res => {
      const rs = res as ApiReturnModel;
      if (rs.code == 0) {
        const data = rs.data as ListPagingModel;
        this.allDataTable = data.content ?? [];
        this.dataTableFilter = this.allDataTable;
        this.dataTable = this.dataTableFilter;
        this.collectionSize = data.totalElements;
      }
      else {
        if (!this.authService.checkInvalidResponse(rs)) this.toast.error(rs.message);
      }
    }, error => {
      this.toast.error(error.message);
    });
  }

  private _loadObjFields() {
    this._layerListService.getLayerFields('InformationReport', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data as ObjectFieldModel[];
          this.objFields = this.objFields.filter(objField => objField?.[ObjectFieldShowType.List]);
          this.getDynamicBusinessList();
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

  getShowColumns() {
    return this.objFields?.filter(
      (objField) =>
        !this._notShowingEditorFields.includes(objField.code?.toLowerCase())
    );
  }
}
