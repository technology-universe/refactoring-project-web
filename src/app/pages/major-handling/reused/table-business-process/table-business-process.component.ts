import { formatDate } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Basic } from '@app/core/lib/basic';
import { CacheAll } from '@app/core/lib/cache';
import { Base64 } from '@app/core/lib/encode';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { DocAssignService } from '../../business-process/doc-assign/reused/service/service-doc-assign.service';
import { Assign, assignDocs, nextProcStepLinks, PbDocument } from '../../shared/models/document.model';
import { DocumentService } from '../../shared/services/document.service';
import { ModalAssignComponent } from '../modal-assign/modal-assign.component';

@Component({
    selector: 'table-business-process',
    templateUrl: './table-business-process.component.html',
    styleUrls: ['./table-business-process.component.scss']
})
export class TableBusinessProcessComponent implements OnInit {
    baseStepCode: string;
    userId: string;
    stepCode: string;
    currentTab: string = "unassigned";
    _listDocs: PbDocument[] = [];
    totalDocs: number = 0;
    page: number;
    pageSize: number = 5;
    searchKey: string = "";
    indexDoc: number = 1;
    sort: string = "asc";
    sortBy: string = "code";
    isShowLoading: boolean = false;
    pageDetail: string;
    nameTab1: string;
    nameTab2: string;
    assignee: string;

    guidEmpty : string = '00000000-0000-0000-0000-000000000000';

    selectDoc: string[] = [];
    isShowButtonMulti: boolean = false;
    renderButtonMulti: nextProcStepLinks[] = [];

    isCheckAll: boolean = false;
    @ViewChild(ModalAssignComponent) ModalAssign;
    @ViewChild(ConfirmModalComponent) rejectModal;

    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
    constructor(
        public authService: AuthService,
        public toast: ToastrService,
        public translate: TranslateService,
        private routerService: Router,
        public activatedRoute: ActivatedRoute,
        public basicService: BasicService,
        public docAssignServie: DocAssignService,
        private documentService: DocumentService,
    ) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sort = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "code";
        })
    }

    // Delete Modal
    public title: string;
    public subTitle: string;
    public modalType: string;


    ngOnInit(): void {
        this.checkUrl();

    }
    checkUrl() {
        let url = this.routerService.parseUrl(this.routerService.url);
        url.queryParams = {};
        let arrData = url.toString();

        arrData = arrData.replace('/major-handling/', "");
        this.pageDetail = arrData;
        arrData = arrData.replace('-', "_");

        let arr = arrData.split('/');

        this.baseStepCode = arr[0].toUpperCase();
        this.getUsername();
        this.checkTab();
    }
    checkTab() {
        if (this.baseStepCode == 'DOC_ASSIGN') {
            this.nameTab1 = 'document-assignee';
            this.nameTab2 = 'document-assigner';
            this.assignee = 'document_assigned_person';
        }
        if (this.baseStepCode == 'DOC_HANDLE') {
            this.nameTab1 = 'document-not-process';
            this.nameTab2 = 'document-have-handle';
            this.assignee = 'document--department-leader';

        }
        if (this.baseStepCode == 'DOC_CHECK') {
            this.nameTab1 = 'document-unchecked';
            this.nameTab2 = 'document-checked';
            this.assignee = 'document-directorate';

        }
        if (this.baseStepCode == 'DOC_APPROVE') {
            this.nameTab1 = 'document-not-approved';
            this.nameTab2 = 'document-approved';
            this.assignee = '';
        }
        if (this.baseStepCode == 'DOC_RETURN') {
            this.nameTab1 = 'document-not-return';
            this.nameTab2 = 'document-have-return';
            this.assignee = '';
        }

    }
    getUsername() {

        let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
        if (json) {
            let userDetail = JSON.parse(Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL)));

            this.userId = userDetail.id;
            this.stepCode = `&currBaseStepCode=${this.baseStepCode}&&assigneeId=${this.userId}`;

            this.loadData(this.page, this.searchKey, this.pageSize, this.stepCode);
            this.changeIndex();
        } else {
        }
    }
    loadData(page: number, searchKey: string, pageSize: number, currBaseStepCode: string) {
        this.isShowLoading = true;
        this.docAssignServie.listPagingAdmstrDocsByBaseStep(page, searchKey, pageSize, currBaseStepCode).subscribe(rs => {
            this.isShowLoading = false;
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                let data = result.data;
                this.changeUrl();
                if (data.content) this._listDocs = data.content
                this.totalDocs = data.totalElements;
                this.getStyle(this._listDocs);
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        },
            error => {
                this.isShowLoading = false;
                this.toast.error(error.message);
            })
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
        let currentUrl = window.location.pathname;
        let data = [{
            key: "page",
            value: this.page
        }, {
            key: "sort",
            value: this.sort
        }, {
            key: "sortBy",
            value: this.sortBy
        }, {
            key: "searchKey",
            value: this.searchKey
        }] as ChangeURLModel[];
        this.basicService.replaceUrlParams(currentUrl, data);
    }
    changeIndex() {
        if (this.page != 1) {
            this.indexDoc = (this.pageSize * (this.page - 1)) + 1;
        }
        else {
            this.indexDoc = 1;
        }
    }
    changePage($event) {
        this.page = $event as number;
        this.loadData(this.page, this.searchKey, this.pageSize, this.stepCode);
        this.changeIndex();
        this.changeUrl()
    }

    search($event) {
        this.page = 1;
        this.searchKey = $event.search_string;
        this.loadData(this.page, this.searchKey, this.pageSize, this.stepCode);
        this.changeUrl()

    }

    actionDoc(docId, item) {
        let docIds = [];
        docIds.push(docId);
        let title = item?.name;
        this.ModalAssign.open(title, docIds, item);
    }

    detail(id) {
        this.routerService.navigate([`major-handling/${this.pageDetail}`, id, 'general-information'], { queryParams: {} });
    }


    excecuteReject(data)
    {
        this.title = "document-reject-title";
        this.subTitle = "document-reject-confirm";
        this.modalType = "reject";
        this.rejectModal.open(data);
    }

    reject(id) {
        let docIds = [];
        docIds.push(id);
        this.excecuteReject(docIds);
    }

    createAssignDocs(data) {
        let assignDocs = [];
        data.forEach(element => {
            let assignDoc: assignDocs = {
                documentId: element,
                nextProcStepLinkId: this.guidEmpty,
            }
            assignDocs.push(assignDoc);

        });
        return assignDocs;
    }

    submit(idLst) {

        let data: Assign = {
            assignDocs: this.createAssignDocs(idLst),
            assigneeId: this.guidEmpty,
            assignedAt: formatDate(new Date(), 'YYYY-MM-dd HH:mm:ss', 'en'),
            assignedNote: "Không giải quyết",
        }

        this.documentService.AssignDoc(data).subscribe(rs => {
            this.isShowLoading = false;
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.selectDoc = [];
                this.isShowButtonMulti = false;
                if (result.data.totalElements == 1) {
                    this.toast.success(result.data.data[0].message);
                }
                else this.toast.success(result.message);
                this.rejectModal.close();
                this.unassigned();
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        },
            error => {
                this.toast.error(error.message);
            })

    }





    unassigned() {
        localStorage.removeItem("major-handling-tab");
        this.page = 1;
        this.currentTab = 'unassigned';
        this.stepCode = `&currBaseStepCode=${this.baseStepCode}&assigneeId=${this.userId}`;
        this.loadData(this.page, this.searchKey, this.pageSize, this.stepCode);
    }
    assigned() {
        if (this.baseStepCode == 'DOC_ASSIGN') {
            localStorage.setItem("major-handling-tab", "");
        }
        if (this.baseStepCode == 'DOC_HANDLE') {
            localStorage.setItem("major-handling-tab", "EDITING_NONE");
        }
        if (this.baseStepCode == 'DOC_CHECK') {
            localStorage.setItem("major-handling-tab", "");
        }
        if (this.baseStepCode == 'DOC_APPROVE') {
            localStorage.setItem("major-handling-tab", "EDITING_NONE");
        }
        if (this.baseStepCode == 'DOC_RETURN') {
            localStorage.setItem("major-handling-tab", "");
        }
        this.page = 1;
        this.currentTab = 'assigned';
        this.stepCode = `&prevBaseStepCode=${this.baseStepCode}&assignerId=${this.userId}`;
        this.loadData(this.page, this.searchKey, this.pageSize, this.stepCode);
    }
    saveAssign(data) {
        this.documentService.AssignDoc(data).subscribe(rs => {
            this.isShowLoading = false;
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.selectDoc = [];
                this.isShowButtonMulti = false;

                if (result.data.totalElements == 1) {
                    this.toast.success(result.data.data[0].message);
                }
                else this.toast.success(result.message);

                this.ModalAssign.close();
                this.unassigned();
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        },
            error => {
                this.toast.error(error.message);
            })
    }

    checkBox(data: PbDocument) {
        if (this.isCheckAll) return this.isCheckAll;
        else {
            return Basic.isArrayIncludesObject(this.selectDoc, data.document);
        }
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
            this.selectDoc = []
            for (let doc of this._listDocs) {
                this.selectDoc.push(doc.document.id);
            }
        } else {
            this.selectDoc = [];
        }
        this.getDocSelect();

    }
    getDocSelect() {
        let _selectDoc: PbDocument[] = this._listDocs.filter(item => {
            for (let docId of this.selectDoc) {
                if (docId == item.document.id) {
                    return item
                }
            }
        })
        this.checkAdmstrProcedCode(_selectDoc)
    }
    checkAdmstrProcedCode(data: PbDocument[]) {
        if (data.length > 0) {
            this.renderButtonMulti = data[0].nextProcStepLinks
            this.renderButtonMulti.push()
            let admstrProcedCode = data[0].document?.admstrProced?.code
            let filterDoc = data.filter(item => item.document?.admstrProced?.code === admstrProcedCode)
            if (filterDoc.length == data.length && filterDoc.length != 0) {
                this.isShowButtonMulti = true
            }
            else this.isShowButtonMulti = false
        }
        else this.isShowButtonMulti = false
    }
    multiDoc(item) {
        let title = item.name;
        this.ModalAssign.open(title, this.selectDoc, item);
    }

    multiRejectDoc() {

        // let idLst  = [];

        // this.selectDoc.forEach(element => {
        //     console.log(element);
        //     idLst.push(element);

        // });
        // this.reject(idLst);
        this.excecuteReject(this.selectDoc);
    }
}
