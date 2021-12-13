import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { ObjClassModel } from '@app/core/services/permission/models/permission.model';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { LegalDocService } from '@app/pages/category/shared/services/legal-doc.service';
import { LegalDocModel } from '@app/pages/category/shared/models/legal-doc.model';
import { ObjTypeModel } from '@app/shared/models/main.model';
import { SearchBoxComponent } from '../search-box/search-box.component';
import { animate, style, transition, trigger } from '@angular/animations';

@Component({
    selector: 'app-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.scss'],
    animations:[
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
export class MainComponent implements OnInit {
    @ViewChild(SearchBoxComponent) _searchbox
    //pagination
    page: number
    pageSize: number = 10;
    listLegalDocs: LegalDocModel[] = []
    searchKey: string = ""
    sortBy: string = 'promugateDate'
    sortOrder: string = 'desc'
    //
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    objClass: string = 'LegalDoc'
    currentObjClass: ObjClassModel = new ObjClassModel;
    _permissionUpdateType: PermissionType = PermissionType.update;
    _permissionDeleteType: PermissionType = PermissionType.delete;
    _permissionCreateType: PermissionType = PermissionType.create;

    listDocumentScope: ObjTypeModel[] = []
    url: string = ""

    //search box
    showOrHidden: boolean = false;
    totalLegalDocs: number = 0;

    fileAppraisalUrl: string
    constructor(public authService: AuthService, private router: Router, private service: LegalDocService, public toast: ToastrService,
        private basicService: BasicService, public activatedRoute: ActivatedRoute,
        public translate: TranslateService, private userPermService: UserPermissionService) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sortOrder = data.sort ? data.sort : "desc";
            this.sortBy = data.sortBy ? data.sortBy : "promugateDate";
        })
    }

    ngOnInit(): void {
        this.fileAppraisalUrl = localStorage.getItem('fileAppraisalUrl');
        this.getDocumentScopeList()
        this.getListLegalDocs(this.page, this.sortBy, this.sortOrder, this.searchKey, this.url);
        this.getCurrentObjClass();
    }

    checkPermission(objClass: ObjClassModel, type: PermissionType) {
        if (!objClass.id) return false;
        return this.userPermService.checkPermission(objClass, type)
    }

    getCurrentObjClass() {
        try {
            this.userPermService.getObjClassByCode(this.objClass, "").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let data = result.data as ObjClassModel[];
                    for (let oc of data) {
                        if (oc.code.toLowerCase() === this.objClass.toLowerCase()) {
                            this.currentObjClass = oc;
                            break;
                        }
                    }
                    if (!this.currentObjClass.code) this.toast.error(this.translate.instant("permission-user_perm_obj_class_fail"));
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    getListLegalDocs(page: number, sortBy: string, sortOrder: string, searchKey: string, url: string) {
        this.service.listPagingLegalDocs(page, sortBy, sortOrder, searchKey, url).subscribe(rs => {
            let result = rs as ApiReturnModel
            if (result.code === 0) {
                let data = result.data
                if (data.content) {
                    this.listLegalDocs = data.content
                    this.totalLegalDocs = data.totalElements;
                }
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }

    search($event) {
        this.page = 1
        this.searchKey = $event['search_string']
        this.getListLegalDocs(this.page, this.sortBy, this.sortOrder, this.searchKey, this.url);
    }

    changePage($event) {
        this.page = $event as number;
        this.getListLegalDocs(this.page, this.sortBy, this.sortOrder, this.searchKey, this.url);
    }

    create() {
        this.router.navigate(['category/industry-and-trade/22/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.router.navigate(['category/industry-and-trade/22/update', id], { queryParams: {} });
    }

    detail(id: string) {
        this.router.navigate(['category/industry-and-trade/22/detail', id], { queryParams: {} });
    }

    assign(id: string) {
        this.router.navigate(['category/industry-and-trade/22/assign', id], { queryParams: {} });
    }

    delete(id: string) {
        this.title = "category-legal-document-confirmdelete_title";
        this.subTitle = "category-legal-document-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        try {
            this.service.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("category-legal-document-delete-success"));
                    this.deleteAssignAdmstrProced($event)
                    this.getListLegalDocs(this.page, this.sortBy, this.sortOrder, this.searchKey, this.url);
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
        this.deleteModal.close();
    }

    deleteAssignAdmstrProced(legalDocId: string) {
        try {
            this.service.assign_deleteAll(legalDocId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {

                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    getDocumentScopeList() {
        try {
            this.service.objType_list_by_objClass("DocumentScope").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listDocumentScope = result.data;
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    submitSearch(event) {
        let url = this.service.checkQueryParamFromApi(event);
        this.url = url;
        this.getListLegalDocs(this.page, this.sortBy, this.sortOrder, this.searchKey, this.url);
    }

    back(){
        this.router.navigate([this.fileAppraisalUrl])
    }
}
