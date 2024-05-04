import { formatDate } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Basic } from '@app/core/lib/basic';
import { CacheAll } from '@app/core/lib/cache';
import { Base64 } from '@app/core/lib/encode';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { DocAssignService } from '@app/pages/major-handling/business-process/doc-assign/reused/service/service-doc-assign.service';
import {
  Assign,
  PbDocument,
  nextProcStepLinks,
} from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ComplaintModalAssignComponent } from '../modal-assign/modal-assign.component';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ComplaintModalAssignCompleteComponent } from '../modal-assign-complete/modal-assign-complete.component';

@Component({
  selector: 'table-business-process',
  templateUrl: './table-business-process.component.html',
  styleUrls: ['./table-business-process.component.scss'],
})
export class TableBusinessProcessComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ComplaintModalAssignComponent) ModalAssign;
  @ViewChild(ConfirmModalComponent) rejectModal;
  @ViewChild(ComplaintModalAssignComponent)
  assignModal: ComplaintModalAssignComponent;
  @ViewChild(ComplaintModalAssignCompleteComponent)
  assignCompleteModal: ComplaintModalAssignCompleteComponent;

  @Input() isComplete: boolean = false;
  @Input() currBaseStepCode: string;
  @Input() prevBaseStepCode: string;
  @Input() currentTab: string = 'unassigned';

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  objFields: any[] = [];
  objClassCode: string = 'ComplainLetter';
  objClassSubCode: string = '';
  userId: string;
  stepCode: string;
  _listDocs: PbDocument[] = [];
  totalDocs: number = 0;
  page: number;
  pageSize: number = 10;
  searchKey: string = '';
  indexDoc: number = 1;
  sort: string = 'asc';
  sortBy: string = 'code';
  isShowLoading: boolean = false;
  pageDetail: string;
  nameTab1: string;
  nameTab2: string;
  assignee: string;
  assignees: any[] = [];

  guidEmpty: string = '00000000-0000-0000-0000-000000000000';

  selectDoc: string[] = [];
  isShowButtonMulti: boolean = false;
  renderButtonMulti: nextProcStepLinks[] = [];

  isCheckAll: boolean = false;

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  // Delete Modal
  public title: string;
  public subTitle: string;
  public modalType: string;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private translate: TranslateService,
    private routerService: Router,
    private activatedRoute: ActivatedRoute,
    private basicService: BasicService,
    private docAssignServie: DocAssignService,
    private documentService: DocumentService,
    private _complaintService: ComplaintService,
    private _layerListService: LayerListService
  ) {
    this.activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'asc';
      this.sortBy = data.sortBy ? data.sortBy : 'code';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    // this.checkUrl();
    this._getObjField();
  }

  //#endregion

  //#region Event

  changeIndex() {
    if (this.page != 1) {
      this.indexDoc = this.pageSize * (this.page - 1) + 1;
    } else {
      this.indexDoc = 1;
    }
  }

  changePage($event) {
    this.page = $event as number;
    this._loadData();
    this.changeIndex();
    this.changeUrl();
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData();
    this.changeUrl();
  }

  actionDoc(docId, item) {
    let docIds = [];
    docIds.push(docId);
    let title = item?.name;
    this.ModalAssign.open(title, docIds, item);
  }

  detail(item) {
    const currentUrl = this.routerService.url?.split('?')?.[0];
    const complainPBDocProcStepId = item?.id;
    const complainLetterId = item?.complainLetter?.id;
    this.routerService.navigate(
      [
        `${currentUrl}/document-management`,
        complainPBDocProcStepId,
        complainLetterId,
      ],
      { queryParams: {} }
    );
  }

  excecuteReject(data) {
    this.title = 'document-reject-title';
    this.subTitle = 'document-reject-confirm';
    this.modalType = 'reject';
    this.rejectModal.open(data);
  }

  reject(id) {
    let docIds = [];
    docIds.push(id);
    this.excecuteReject(docIds);
  }

  createAssignDocs(data) {
    let assignDocs = [];
    data.forEach((element) => {
      let assignDoc = {
        documentId: element,
        nextProcStepLinkId: this.guidEmpty,
      };
      assignDocs.push(assignDoc);
    });
    return assignDocs;
  }

  unassigned() {
    localStorage.removeItem('major-handling-tab');
    this.page = 1;
    this.currentTab = 'unassigned';
    this.stepCode = `&currBaseStepCode=${this.currBaseStepCode}&assigneeId=${this.userId}`;
    this._loadData();
  }

  assigned() {
    if (this.currBaseStepCode == 'DOC_ASSIGN') {
      localStorage.setItem('major-handling-tab', '');
    }
    if (this.currBaseStepCode == 'DOC_HANDLE') {
      localStorage.setItem('major-handling-tab', 'EDITING_NONE');
    }
    if (this.currBaseStepCode == 'DOC_CHECK') {
      localStorage.setItem('major-handling-tab', '');
    }
    if (this.currBaseStepCode == 'DOC_APPROVE') {
      localStorage.setItem('major-handling-tab', 'EDITING_NONE');
    }
    if (this.currBaseStepCode == 'DOC_RETURN') {
      localStorage.setItem('major-handling-tab', '');
    }
    this.page = 1;
    this.currentTab = 'assigned';
    this.stepCode = `&prevBaseStepCode=${this.currBaseStepCode}&assignerId=${this.userId}`;
    this._loadData();
  }

  onCheck(data: PbDocument, $event: boolean) {
    if ($event) {
      this.selectDoc = Basic.pushData(this.selectDoc, data.document.id);
    } else {
      this.selectDoc = Basic.removeData(this.selectDoc, data.document.id);
    }
    this.getDocSelect();
    if (this.selectDoc.length === this._listDocs.length) this.isCheckAll = true;
    else this.isCheckAll = false;
  }

  onCheckAll() {
    if (this.isCheckAll) {
      this.selectDoc = [];
      for (let doc of this._listDocs) {
        this.selectDoc.push(doc.document.id);
      }
    } else {
      this.selectDoc = [];
    }
    this.getDocSelect();
  }

  getDocSelect() {
    let _selectDoc: PbDocument[] = this._listDocs.filter((item) => {
      for (let docId of this.selectDoc) {
        if (docId == item.document.id) {
          return item;
        }
      }
    });
    this.checkAdmstrProcedCode(_selectDoc);
  }

  multiDoc(item) {
    let title = item.name;
    this.ModalAssign.open(title, this.selectDoc, item);
  }

  multiRejectDoc() {
    // let idLst  = [];

    // this.selectDoc.forEach(element => {
    //     idLst.push(element);

    // });
    // this.reject(idLst);
    this.excecuteReject(this.selectDoc);
  }

  handleOpenAssignModal($event, nextProcStepLink, item) {
    const id = nextProcStepLink?.id;
    if (!id) return;
    this._getAssigneeComplainPBDocProcStep(id, nextProcStepLink, item);
  }

  //#endregion

  //#region Data

  private _getObjField() {
    this._layerListService
      .getLayerFields(this.objClassCode, this.objClassSubCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;
            this._loadData();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _getAssigneeComplainPBDocProcStep(
    nextProcStepLinkId,
    nextProcStepLink,
    item
  ) {
    this._complaintService
      .getAssigneeComplainPBDocProcStep(nextProcStepLinkId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.assignees = result.data;
            const assignDocs = [
              {
                documentId: item?.complainLetter?.id,
                nextProcStepLinkId: nextProcStepLinkId,
              },
            ];

            if (!this.isComplete) {
              this.assignModal.open(
                nextProcStepLink?.name,
                assignDocs,
                item,
                this.assignees
              );
            } else {
              this.assignCompleteModal.open(
                nextProcStepLink?.name,
                assignDocs,
                item,
                this.assignees
              );
            }
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  getUsername() {
    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(
        Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL))
      );

      this.userId = userDetail.id;
      this.stepCode = `&currBaseStepCode=${this.currBaseStepCode}&&assigneeId=${this.userId}`;

      this._loadData();
      this.changeIndex();
    } else {
    }
  }

  private _loadData() {
    this.isShowLoading = true;
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
    this._complaintService
      .getListPagingComplainPBDocProcStep(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sort,
        this.searchKey,
        {
          isLatest: true,
          currBaseStepCode: this.currBaseStepCode,
          prevBaseStepCode: this.prevBaseStepCode,
          assigneeId: this.userId,
        }
      )
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data;
            this.changeUrl();
            if (data.content) this._listDocs = data.content;
            this.totalDocs = data.totalElements;
            this.getStyle(this._listDocs);
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this.isShowLoading = false;
          this._toastrService.error(error.message);
        }
      );
  }

  submit(idLst) {
    let data: Assign = {
      assignDocs: this.createAssignDocs(idLst),
      assigneeId: this.guidEmpty,
      assignedAt: formatDate(new Date(), 'YYYY-MM-dd HH:mm:ss', 'en'),
      assignedNote: 'Không giải quyết',
    };

    this.documentService.AssignDoc(data).subscribe(
      (rs) => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectDoc = [];
          this.isShowButtonMulti = false;
          if (result.data.totalElements == 1) {
            this._toastrService.success(result.data.data[0].message);
          } else this._toastrService.success(result.message);
          this.rejectModal.close();
          this.unassigned();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  saveAssign(data) {
    this._complaintService.assignComplainPBDocProcStep(data).subscribe(
      (rs) => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectDoc = [];
          this.isShowButtonMulti = false;

          if (result.data.totalElements == 1) {
            this._toastrService.success(result.data.data[0].message);
          } else this._toastrService.success(result.message);

          this.ModalAssign.close();
          this.unassigned();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Method

  checkUrl() {
    let url = this.routerService.parseUrl(this.routerService.url);
    url.queryParams = {};
    let arrData = url.toString();

    arrData = arrData.replace('/major-handling/', '');
    this.pageDetail = arrData;
    arrData = arrData.replace('-', '_');

    let arr = arrData.split('/');

    // this.baseStepCode = arr[0].toUpperCase();
    this.getUsername();
    this.checkTab();
  }

  checkTab() {
    if (this.currBaseStepCode == 'DOC_ASSIGN') {
      this.nameTab1 = 'document-assignee';
      this.nameTab2 = 'document-assigner';
      this.assignee = 'document_received_person'; // "document_assigned_person"; // "Người được phân công"
    }
    if (this.currBaseStepCode == 'DOC_HANDLE') {
      this.nameTab1 = 'document-not-process';
      this.nameTab2 = 'document-have-handle';
      this.assignee = 'document_received_person'; // "document--department-leader"; // "Lãnh Đạo Phòng"
      localStorage.removeItem('major-handling-tab');
    }
    if (this.currBaseStepCode == 'DOC_CHECK') {
      this.nameTab1 = 'document-unchecked';
      this.nameTab2 = 'document-checked';
      this.assignee = 'document_received_person'; // "document-directorate"; // "Ban Giám Đốc"
    }
    if (this.currBaseStepCode == 'DOC_APPROVE') {
      this.nameTab1 = 'document-not-approved';
      this.nameTab2 = 'document-approved';
      this.assignee = '';
    }
    if (this.currBaseStepCode == 'DOC_RETURN') {
      this.nameTab1 = 'document-not-return';
      this.nameTab2 = 'document-have-return';
      this.assignee = '';
    }
  }

  isDisableApproveButton(item, row) {
    // const submitButtonList = ['Trình Lãnh Đạo Phòng', 'Trình Ban Giám Đốc', 'Chuyển trả'];
    // let submitButtonItem = submitButtonList.find((nameButton) => nameButton === item.name);
    // if (submitButtonItem) { // (*) button Trình lãnh đạo
    // 	let processStatusExsist = row?.processStatus?.code;
    // 	let processingStepStatusCode = (processStatusExsist) ? parseInt(processStatusExsist) : null;
    // 	return (processingStepStatusCode === 0) ? true : false;
    // }
    return false;
  }

  getStyle(data) {
    for (let item of data) {
      let button = item.nextProcStepLinks;
      for (let buttons of button) {
        buttons.styleUI = JSON.parse(buttons.styleUI);
      }
    }
  }

  changeUrl() {
    // let currentUrl = window.location.pathname;
    // let data = [
    // 	{
    // 		key: "page",
    // 		value: this.page,
    // 	},
    // 	{
    // 		key: "sort",
    // 		value: this.sort,
    // 	},
    // 	{
    // 		key: "sortBy",
    // 		value: this.sortBy,
    // 	},
    // 	{
    // 		key: "searchKey",
    // 		value: this.searchKey,
    // 	},
    // ] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  checkBox(data: PbDocument) {
    if (this.isCheckAll) return this.isCheckAll;
    else {
      return Basic.isArrayIncludesObject(this.selectDoc, data.document);
    }
  }

  checkAdmstrProcedCode(data: PbDocument[]) {
    if (data.length > 0) {
      this.renderButtonMulti = data[0].nextProcStepLinks;
      this.renderButtonMulti.push();
      let admstrProcedCode = data[0].document?.admstrProced?.code;
      let filterDoc = data.filter(
        (item) => item.document?.admstrProced?.code === admstrProcedCode
      );
      if (filterDoc.length == data.length && filterDoc.length != 0) {
        this.isShowButtonMulti = true;
      } else this.isShowButtonMulti = false;
    } else this.isShowButtonMulti = false;
  }

  filterObjFields() {
    return Basic.filterObjFields(this.objFields, ObjectFieldShowType.List);
  }

  getIcon(styleUI) {
    const style = JSON.parse(styleUI);
    return style?.icon;
  }

  //#endregion
}
