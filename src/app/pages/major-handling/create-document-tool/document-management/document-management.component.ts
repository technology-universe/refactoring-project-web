import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@app/shared/models/global.model';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { AdmstrDocModel } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '../../shared/services/document.service';
import { TranslateService } from '@ngx-translate/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { SearchBoxDocumentComponent } from '../../reused/search-box/search-box.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';


@Component({
  selector: 'app-document-management',
  templateUrl: './document-management.component.html',
  styleUrls: ['./document-management.component.scss'],
  animations: [
    trigger('enterExitRight', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(200px)' }),
        animate(
          '500ms ease-in',
          style({ opacity: 1, transform: 'translateX(0)' })
        ),
      ]),
      transition(':leave', [
        animate(
          '500ms ease-in',
          style({ opacity: 0, transform: 'translateX(200px)' })
        ),
      ]),
    ]),
  ]

})
export class DocumentManagementComponent implements OnInit {

  //#region Input, Output

  @ViewChild(SearchBoxDocumentComponent) _searchBoxDocumentComponent: SearchBoxDocumentComponent;
  @ViewChild('deleteDocument') _deleteDocumentConfirmModalComponent: ConfirmModalComponent;
  @ViewChild('deleteDocumentByListCode') _deleteDocumentByListCodeConfirmModalComponent: ConfirmModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _isShowLoading: boolean = false;
  private _listFormatDocs: AdmstrDocModel[] = [];
  private _listSelectedCheckboxDocument: string[] = [];
  private _newData: any[] = [];
  private _layerFields: any[] = [];
  private _searchKey: string = "";
  private _url: string = "";
  private _sort: string = "asc";
  private _sortBy: string = "code";

  indexDoc: number = 1;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  showOrHiden: boolean = false;

  listDocs: AdmstrDocModel[] = [];
  totalDocs: number = 0;
  objectData = [];
  page: number = 1;
  pageSize: number = 5;

  title: string = '';
  subTitle: string = '';
  modalType: string = '';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastService: ToastrService,
    private _documentService: DocumentService,
    private _translateService: TranslateService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _basicService: BasicService
  ) {
    this._activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this._searchKey = data.searchKey ? data.searchKey : "";
      this._sort = data.sort ? data.sort : "asc";
      this._sortBy = data.sortBy ? data.sortBy : "code";
    })
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadLayerFields("PBDocument", "");
  }

  //#endregion

  //#region Data

  private _loadLayerFields(layerCode, layerSubCode) {
    this._documentService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this._layerFields = result.data as LayerFieldsModel[];
        this._loadData(this.pageSize, this.page, this._sort, this._sortBy, this._searchKey, this._url);
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
  }

  private _loadData(pageSize: number, page: number, sort: string, sortBy: string, searchKey: string, url: string) {
    // Lấy hồ sơ TEST (chỉ áp dụng cho Công cụ tạo hồ sơ > Danh sách hồ sơ)
    url += '&type=TEST';

    this._isShowLoading = true;
    this._documentService.listPagingAdmstrDocs(pageSize, page, sort, sortBy, searchKey, url).subscribe(rs => {
      this._isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ListPagingModel;
        this._changeUrl();
        if (data.content) { this._listFormatDocs = data.content as AdmstrDocModel[]; }
        this.totalDocs = data.totalElements;
        this._formatData();
        this._changeIndex();
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._isShowLoading = false;
      this._toastService.error(error.message);
    })
  }

  private _deleteDocumentById(id: string) {    
    this._documentService.deleteDocsByID(id).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        this._toastService.success(this._translateService.instant("delete-success"));
        this.page = 1;
        this._loadData(this.pageSize, this.page, this._sort, this._sortBy, this._searchKey, this._url);
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
    this._deleteDocumentConfirmModalComponent.close();
  }

  private _deleteDocumentByListCode() {    
    this._documentService.deleteDocsByListCode(this._listSelectedCheckboxDocument).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        this._toastService.success(this._translateService.instant("delete-success"));
        this.page = 1;
        this._listSelectedCheckboxDocument = [];
        this._loadData(this.pageSize, this.page, this._sort, this._sortBy, this._searchKey, this._url);
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
    this._deleteDocumentByListCodeConfirmModalComponent.close();
  }

  //#endregion

  //#region Event

  handleSubmitSearch($event) {
    const url = this._documentService.checkDataCallApiRecordPBDoc($event);
    this._url = url;
    this.page = 1;
    this._loadData(this.pageSize, this.page, this._sort, this._sortBy, this._searchKey, this._url);
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._changeIndex();
    this._loadData(this.pageSize, this.page, this._sort, this._sortBy, this._searchKey, this._url);
  }

  handleSelectCert($event, id) {
    this._routerService.navigate(['major-handling/document-management', id,'general-information']);
  }

  handleDeleteCert($event) {
    const id = $event;
    this.title = "create_document_tool-doc_management-confirmdelete_title";
    this.subTitle = "create_document_tool-doc_management-confirmdelete_subtitle";
    this.modalType = "delete";
    this._deleteDocumentConfirmModalComponent.open(id);
  }

  handleDeleteCertByListCode($event) {
    if (!this._listSelectedCheckboxDocument?.length) return;

    this.title = "create_document_tool-doc_management-confirmdelete_title";
    this.subTitle = "create_document_tool-doc_management-confirmdelete_subtitle";
    this.modalType = "delete";
    this._deleteDocumentByListCodeConfirmModalComponent.open(this._listSelectedCheckboxDocument);
  }

  handleSubmitDelete($event) {
    this._deleteDocumentById($event);
  }

  handleSubmitDeleteByListCode($event) {
    this._deleteDocumentByListCode();
  }

  handleCheckDocument($event, data) {
    const documentCode = data.code;
    if (!documentCode) return;

    const checked = $event.target.checked;
    if (checked) {
      this._listSelectedCheckboxDocument.push(documentCode);
    } else {
      this._listSelectedCheckboxDocument = this._listSelectedCheckboxDocument.filter(element => element !== documentCode);
    }
  }

  //#endregion

  //#region Method

  private _changeIndex(){
    if (this.page != 1) {
      this.indexDoc = (this.pageSize * (this.page - 1)) + 1;
    }
    else {
      this.indexDoc = 1;
    }
  }
  
  private _changeUrl() {
    // let currentUrl = window.location.pathname;
    // let data = [{
    //   key: "page",
    //   value: this.page
    // }, {
    //   key: "sort",
    //   value: this._sort
    // }, {
    //   key: "sortBy",
    //   value: this._sortBy
    // }, {
    //   key: "searchKey",
    //   value: this._searchKey
    // }] as ChangeURLModel[];
    // this._basicService.replaceUrlParams(currentUrl, data);

    this._basicService.setParamsURL({
      page: this.page,
      sort: this._sort,
      sortBy: this._sortBy,
      searchKey: this._searchKey
    });
  }

  private _formatData() {
    this._newData = [];
    this.objectData = [];
    if (this._listFormatDocs.length > 0) {
      const valueToRemove = ["id", "objectId", "code", "reprName", "email", "createdAt", "statusUpdAt", "updatedAt", "district", "ward",  "DocApplicantId", "CurrDocProcStepId", "PrevProcStep"];
      const dateFormat = ["receivedDate", , "returnedDate", "completedDate"]
      for (let a = 0; a < valueToRemove.length; a++) {
        this._layerFields = this._layerFields.filter(item => item.code.toLowerCase() !== valueToRemove[a].toLowerCase());
      }
      this._layerFields.forEach(item => this.objectData.push(item.name));
      for (let i = 0; i < this._listFormatDocs.length; i++) {
        let objectData = Object.keys(this._listFormatDocs[i]);
        let _dataDetail = {};
        for (let key of objectData) {
          let b = this._layerFields.filter(item => item.code.toLowerCase() == key.toLowerCase());
          const obj = this._listFormatDocs[i][key];
          let a = dateFormat.filter(item => item.toLowerCase() == key.toLowerCase())
          if (a.length > 0) {
            this._listFormatDocs[i][key] = this._formatDateToDDMMYYY(this._listFormatDocs[i][key])
          }
          if (obj instanceof Object) {
            this._listFormatDocs[i][key] = obj.name;
          }
          if (b.length == 0) {
            _dataDetail[key] = this._listFormatDocs[i][key];
          }
          if (b.length > 0) {
            _dataDetail[b[0].name] = this._listFormatDocs[i][key];
          }
        }
        this._newData.push(_dataDetail);
      }
      this.listDocs = this._newData;
    }
  }

  private _formatDateToDDMMYYY(date) {
    let newDate = "";
    let spliTime = date.split(" ");

    let arr = spliTime[0].split("-");
    newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;
    return newDate
  }

  isChecked(data) {
    const documentCode = data.code;
    if (!documentCode) return;

    const isChecked = this._listSelectedCheckboxDocument.some(element => element === documentCode);
    return isChecked;
  }

  //#endregion
}
