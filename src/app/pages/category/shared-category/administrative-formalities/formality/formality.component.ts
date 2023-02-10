import { Component, OnInit, ViewChild, Input, SimpleChange } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { Router, ActivatedRoute } from '@angular/router'
import { LgspService } from '@app/pages/category/shared/services/lgsp.service';
import { formatDate } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { LgspAdmstrProcedModel } from '@app/pages/category/shared/models/lgsp.model';
import { ConfirmSyncModalComponent } from '@app/reused/confirm-sync-modal/confirm-sync-modal.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { AttachedFileModalComponent } from '@app/reused/attached-file-modal/attached-file-modal.component';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { AdmstrProcedModel } from '@app/pages/category/shared/models/admstr-proced.model';
import { AdmstrProcedService } from '@app/pages/category/shared/services/admstr-proced.service';
import { AdmstrProcedSectorService } from '@app/pages/category/shared/services/admstr-proced-sector.service';
import { AdmstrProcedSectorModel } from '@app/pages/category/shared/models/admstr-proced-sector.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ConfigModalComponent } from './config-modal/config-modal.component';

@Component({
    selector: 'app-formality',
    templateUrl: './formality.component.html',
    styleUrls: ['./formality.component.scss']
})
export class FormalityComponent implements OnInit {
    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

    //pagination
    page: number = 1;
    pageSize: number = 10;

    searchKey: string = "";

    listFormality: AdmstrProcedModel[] = []

    sortBy: string = 'code'
    sortOrder: string = 'asc'

    //
    createCount: number = 0;
    updateCount: number = 0;
    createCheck: number
    updateCheck: number
    //
    @ViewChild(ConfirmSyncModalComponent) notifyModal;
    @ViewChild(AttachedFileModalComponent) tableModal;
    @ViewChild(ConfigModalComponent) configModal;
    
    title: string;
    subTitle: string;
    modalType: string;

    listAllAdmstrProceds: AdmstrProcedModel[] = []
    lgspList: LgspAdmstrProcedModel[] = []
    isHide: boolean
    isLoading: boolean;
    constructor(public authService: AuthService, private routerService: Router, private service: AdmstrProcedService, public toast: ToastrService,
        private basicService: BasicService, public activatedRoute: ActivatedRoute, private admstrProcedSectorSvc: AdmstrProcedSectorService,
        private lgspService: LgspService, public translate: TranslateService,
        private userPermService: UserPermissionService) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sortOrder = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "code";
        })
    }

    ngOnInit(): void {
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
        this.getAllAdmstrProced(this.sortBy, this.sortOrder, this.searchKey)
    }

    ngOnChanges(changes: SimpleChange) {
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    isAdmin() {
        return this.userPermService.isAdmin()
    }

    loadData(sortOrder: string, sortBy: string, searchKey: string) {
        this.service.getAdmstrProced(sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listFormality = result['data']
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    changeUrl() {
        // let currentUrl = window.location.pathname;
        // let data = [{
        //     key: "page",
        //     value: this.page
        // }, {
        //     key: "sort",
        //     value: this.sortOrder
        // }, {
        //     key: "sortBy",
        //     value: this.sortBy
        // }, {
        //     key: "searchKey",
        //     value: this.searchKey
        // }] as ChangeURLModel[];
        // this.basicService.replaceUrlParams(currentUrl, data);

        this.basicService.setParamsURL({
            page: this.page,
            sort: this.sortOrder,
            sortBy: this.sortBy,
            searchKey: this.searchKey
        });
    }

    search($event) {
        this.page = 1
        this.searchKey = $event['search_string'];
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    getListFromLgspDVC() {
        let sub = this.lgspService.loginDVC_MC().subscribe(res => {
            let result = res as ApiReturnModel
            if (result.code == 0) {
                let body = {
                    key: "MOTCUA",
                    secretkey: "AxKENhdZRI/GkWzxmxlOAmGrZdysLUlgyh9p7Y8x5",
                    DonViID: "3"
                }
                this.lgspService.getListFromDVC_MC('WSDanhSachThuTuc', result.data, body).subscribe(data => {
                    var result = data["resultObject"]
                    this.lgspList = JSON.parse(result) as LgspAdmstrProcedModel[]
                    this.notify()
                    this.notifyModal.open();
                    this.isLoading = false;
                })
            }
            else {
                this.isLoading = false;
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(this.translate.instant('category-sync-error'));
            }
        })

        setTimeout(() => {
            if (this.lgspList.length == 0) {
                sub.unsubscribe()
                this.isLoading = false;
                this.toast.error(this.translate.instant('category-sync-error'));
            }
        }, 30000);
    }

    updateObjClass(){
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
        // this.activatedRoute.queryParams.subscribe(data => {
        //     this.page = data.page ? parseInt(data.page) : 1;
        //     this.searchKey = data.searchKey ? data.searchKey : "";
        //     this.sortOrder = data.sort ? data.sort : "asc";
        //     this.sortBy = data.sortBy ? data.sortBy : "code";
        // })
        // this.toast.info(this.translate.instant("category-admstrproced-formality-update-success"));
    }
    
    // async submit() {
    //     this.notifyModal.isLoading = true

    //     if (this.createCheck == 0 && this.updateCheck == 0) {
    //         this.notifyModal.close();
    //         return this.toast.info(this.translate.instant("no-data-need-sync"));
    //     }
    //     let createMes = 0
    //     let updateMes = 0
    //     for (let lgsp of this.lgspList) {
    //         let data = {
    //             'code': lgsp.ThuTucID.toString(),
    //             'name': lgsp.TenThuTuc.toString(),
    //             'lgspId': lgsp.ThuTucID.toString(),
    //             'admstrSectorLgspId': lgsp.LinhVucID.toString(),
    //             'resolvedDate': lgsp.SoNgayGiaiQuyet.toString(),
    //             'syncStatus': '1',
    //             'syncDate': formatDate(new Date(), 'yyyy-MM-dd HH:mm:ss', 'en-US')
    //         } as AdmstrProcedModel
    //         if (this.listAllAdmstrProceds.length == 0) {
    //             await this.service.create(data).then(rs => {
    //                 if (rs['code'] == 0) {
    //                     createMes = 0
    //                 }
    //                 else {
    //                     createMes = 1
    //                 }
    //             })
    //         }
    //         else {
    //             let exist = 0
    //             for (let sector of this.listAllAdmstrProceds) {
    //                 if (sector.lgspId == lgsp.ThuTucID) {
    //                     exist = 1;
    //                     if (!(sector.code == lgsp.ThuTucID && sector.name == lgsp.TenThuTuc
    //                         && sector.resolvedDate === lgsp.SoNgayGiaiQuyet.toString())) {
    //                         await this.service.update(data, sector.id).then(rs => {
    //                             if (rs['code'] == 0) {
    //                                 updateMes = 0
    //                             }
    //                             else {
    //                                 updateMes = 1
    //                             }
    //                         })
    //                     }
    //                     break
    //                 }
    //                 else {
    //                     exist = 0
    //                 }
    //             }

    //             if (exist == 0) {
    //                 await this.service.create(data).then(rs => {
    //                     if (rs['code'] == 0) {
    //                         createMes = 0
    //                     }
    //                     else {
    //                         createMes = 1
    //                     }
    //                 })
    //             }
    //         }
    //     }
    //     if (this.createCheck > 0) {
    //         if (createMes == 0) {
    //             this.toast.success(this.translate.instant("create-success"));
    //         }
    //         else {
    //             this.toast.error(this.translate.instant("create-failed"));
    //         }
    //     }

    //     if (this.updateCheck > 0) {
    //         if (updateMes == 0 && this.updateCount > 0) {
    //             this.toast.success(this.translate.instant("update-success"));
    //         }
    //         else {
    //             this.toast.error(this.translate.instant("update-failed"))
    //         }
    //     }

    //     this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    //     this.notifyModal.isLoading = false
    //     this.notifyModal.close();
    // }

    notify() {
        let exist = 0
        this.notifyModal.listItem = []
        for (let lgsp of this.lgspList) {
            if (this.listAllAdmstrProceds.length == 0) {
                this.createCount++
                // show list in modal
                lgsp.PhanLoai = "Tạo mới"
                this.notifyModal.listItem = this.lgspList
            }
            else {
                for (let sector of this.listAllAdmstrProceds) {
                    if (sector.lgspId == lgsp.ThuTucID) {
                        exist = 1;
                        if (!(sector.code == lgsp.ThuTucID && sector.name == lgsp.TenThuTuc
                            && sector.resolvedDate == lgsp.SoNgayGiaiQuyet)) {
                            this.updateCount++
                            // show list in modal
                            lgsp.PhanLoai = "Cập nhật"
                            this.notifyModal.listItem.push(lgsp)
                        }
                        break
                    }
                    else {
                        exist = 0
                    }
                }

                if (exist == 0) {
                    this.createCount++
                    // show list in modal
                    lgsp.PhanLoai = "Tạo mới"
                    this.notifyModal.listItem.push(lgsp)
                }
            }
        }
        this.notifyModal.listItem.sort((a: any, b: any) => (a.PhanLoai < b.PhanLoai ? -1 : 1))
        this.notifyModal.listItem = this.notifyModal.listItem.map(item => ({
            'Mã': item.ThuTucID,
            'Tên thủ tục': item.TenThuTuc,
            // 'ID lĩnh vực': item.LinhVucID,
            'Só ngày': item.SoNgayGiaiQuyet,
            'Phân loại': item.PhanLoai
        }));
        this.title = "warning-conflict-data";
        if (this.createCount == 0 && this.updateCount == 0) {
            this.isHide = false;
            this.subTitle = this.translate.instant('no-data-need-sync')
        }
        else {
            this.isHide = true;
            this.subTitle = this.translate.instant('sync-data-from-lgsp').replace("{0}", this.createCount).replace("{1}", this.updateCount)
        }
        this.createCheck = this.createCount
        this.updateCheck = this.updateCount
        this.createCount = 0
        this.updateCount = 0
    }

    syncConfig() {
        this.isLoading = true
        this.getListFromLgspDVC()
    }

    detail(id: string) {
        this.service.detail(id).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                let listAdmProced = result.data
                let listAttachedFile = listAdmProced.attachedFile
                if (listAttachedFile) {
                    this.tableModal.listItem = listAttachedFile
                }
                else {
                    this.tableModal.listItem = []
                }
                this.tableModal.open(id)
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }
    config(id: string) { // open modal
        this.configModal.open(id)
    }

    getAllAdmstrProced(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.getAllAdmstrProced(sortBy, sortOrder, searchKey).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listAllAdmstrProceds = result.data;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }
}
