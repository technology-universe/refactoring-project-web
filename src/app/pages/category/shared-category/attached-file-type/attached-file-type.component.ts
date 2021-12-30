import { Component, OnInit, ViewChild } from '@angular/core';
import { AttachedFileTypeService } from '../../shared/services/attached-file-type.service';
import { AttachedFileTypeModel } from '../../shared/models/attached-file-type.model';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { ConfirmSyncModalComponent } from '@app/reused/confirm-sync-modal/confirm-sync-modal.component';
import { LgspService } from '../../shared/services/lgsp.service';
import { LgspAttachedFileType } from '../../shared/models/lgsp.model';
import { AdmstrProcedService } from '../../shared/services/admstr-proced.service';
import { AdmstrProcedModel } from '../../shared/models/admstr-proced.model';
import { formatDate } from '@angular/common';

@Component({
    selector: 'app-attached-file-type',
    templateUrl: './attached-file-type.component.html',
    styleUrls: ['./attached-file-type.component.scss']
})
export class AttachedFileTypeComponent implements OnInit {
    searchKey: string = "";
    sortBy: string = 'code';
    sortOrder: string = 'asc';

    page: number = 1;
    pageSize: number = 10;

    listFiles: AttachedFileTypeModel[] = []
    listFileSyncs: AttachedFileTypeModel[] = []
    // sync modal
    @ViewChild(ConfirmSyncModalComponent) notifyModal;
    title: string;
    subTitle: string;
    modalType: string;
    modalSize: string
    isLoading: boolean
    isHide: boolean = true
    isSearch: boolean = false;
    lgspList: any

    //
    createCount: number = 0;
    updateCount: number = 0;
    createCheck: number
    updateCheck: number
    //
    
    listAdmstrProceds: AdmstrProcedModel[] = []
    constructor(public authService: AuthService, public attachedFileTypeService: AttachedFileTypeService, public toast: ToastrService,
        public translate: TranslateService,
        private userPermService: UserPermissionService,
        private lgspService: LgspService,
        private admstrProcedSvc: AdmstrProcedService) { }

    ngOnInit(): void {
        this.loadData()
        this.getAdmstrProceds()
    }

    isAdmin() {
        return this.userPermService.isAdmin()
    }

    loadData() {
        try {
            this.attachedFileTypeService.getList(this.sortBy, this.sortOrder, this.searchKey).subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listFiles = result.data;
                    if (this.isSearch == false) {
                        this.listFileSyncs = this.listFiles
                    }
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

    search($event) {
        this.page = 1
        this.isSearch = true;
        this.searchKey = $event['search_string'];
        this.loadData()
    }

    getAdmstrProceds() {
        try {
            this.admstrProcedSvc.getAdmstrProced("code", "asc", "").subscribe(rs => {
                let result = rs as ApiReturnModel
                if (result.code == 0) {
                    this.listAdmstrProceds = result.data
                }
                else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            })
        }
        catch (error) {
            this.toast.error(error.statusText);
        }
    }

    async getListFromLgspWithAdmstrProcedCode(admstrProcedCode: string) {
        let token: string
        await this.lgspService.loginDVC_MC().toPromise().then(res => {
            let result = res as ApiReturnModel
            if (result.code == 0) {
                token = result.data
            }
            else {
                this.isLoading = false;
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(this.translate.instant('category-sync-error'));
            }
        })

        let body = {
            key: "SoCongThuong",
            secretkey: "U0NUQmluaER1b25n",
            ThuTucHanhChinhID: admstrProcedCode
        }
        await this.lgspService.getListFromMC_SCT('WSDongBoThanhPhanKemTheoThuTuc', token, body).toPromise().then(rs => {
            let result = rs['resultObject']
            let value = JSON.parse(result)
            value.admstrProcedCode = admstrProcedCode
            this.lgspList.push(value)
        })
    }

    async getListFromLgspMC_SCT() {
        if (this.listAdmstrProceds) {
            this.isLoading = true
            this.lgspList = []
            await Promise.all(this.listAdmstrProceds.map(async x => {
                await this.getListFromLgspWithAdmstrProcedCode(x.code)
            }))
            this.notify()
            this.notifyModal.open();
            this.isLoading = false;
        }
        
        // setTimeout(() => {
        //     if (this.lgspList.length == 0) {
        //         sub.unsubscribe()
        //         this.isLoading = false;
        //         this.toast.error(this.translate.instant('category-sync-error'));
        //     }
        // }, 5000);
    }

    notify() {
        let exist = 0
        this.notifyModal.listItem = []
        for (let listItem of this.lgspList) {
            for (let lgsp of listItem) {
                if (this.listFileSyncs.length == 0) {
                    this.createCount++
                    // show list in modal
                    lgsp.PhanLoai = "Tạo mới"
                    this.notifyModal.listItem = listItem
                }
                else {
                    for (let file of this.listFileSyncs) {
                        if (file.lgspId == lgsp.MaLoaiHoSoDinhKem) {
                            exist = 1;
                            if (!(file.code == lgsp.MaLoaiHoSoDinhKem && file.name == lgsp.TenLoaiHoSoDinhKem)) {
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
            
        }
        this.notifyModal.listItem.sort((a: any, b: any) => (a.PhanLoai < b.PhanLoai ? -1 : 1))
        this.notifyModal.listItem = this.notifyModal.listItem.map(item => ({
            'Mã hồ sơ': item.MaLoaiHoSoDinhKem,
            'Tên hồ sơ': item.TenLoaiHoSoDinhKem,
            'Phân loại': item.PhanLoai
        }));
        this.title = "warning-conflict-data";
        if (this.createCount == 0 && this.updateCount == 0) {
            this.isHide = false;
            this.subTitle = this.translate.instant('no-data-need-sync')
        }
        else
        {
            this.isHide = true;
            this.subTitle = this.translate.instant('sync-data-from-lgsp').replace("{0}", this.createCount).replace("{1}", this.updateCount)
        }
        this.createCheck = this.createCount
        this.updateCheck = this.updateCount
        this.createCount = 0
        this.updateCount = 0
    }

    async submit() {
        this.notifyModal.isLoading = true

        if (this.createCheck == 0 && this.updateCheck == 0) {
            this.notifyModal.close();
            return this.toast.info(this.translate.instant("no-data-need-sync"));
        }
        let createMes = 0
        let updateMes = 0
        for (let listItem of this.lgspList) {
            for (let lgsp of listItem) {
                let data = {
                    'code': lgsp.MaLoaiHoSoDinhKem.toString(),
                    'name': lgsp.TenLoaiHoSoDinhKem.toString(),
                    'admstrProcedCode': listItem.admstrProcedCode.toString(),
                    'lgspId': lgsp.MaLoaiHoSoDinhKem.toString(),
                    'syncStatus': '1',
                    'syncDate': formatDate(new Date(), 'yyyy-MM-dd HH:mm:ss', 'en-US')
                } as AttachedFileTypeModel
                if (this.listFileSyncs.length == 0) {
                    await this.attachedFileTypeService.create(data).toPromise().then(rs => {
                        let result = rs as ApiReturnModel;
                        if (result.code == 0) {
                            createMes = 0
                        }
                        else {
                            createMes = 1
                        }
                    })
                }
                else {
                    let exist = 0
                    for (let file of this.listFileSyncs) {
                        if (file.lgspId == lgsp.MaLoaiHoSoDinhKem) {
                            exist = 1;
                            if (!(file.code == lgsp.MaLoaiHoSoDinhKem && file.name == lgsp.TenLoaiHoSoDinhKem)) {
                                await this.attachedFileTypeService.update(data, file.id).toPromise().then(rs => {
                                    let result = rs as ApiReturnModel
                                    if (result.code == 0) {
                                        updateMes = 0
                                    }
                                    else {
                                        updateMes = 1
                                    }
                                })
                            }
                            break
                        }
                        else {
                            exist = 0
                        }
                    }
    
                    if (exist == 0) {
                        await this.attachedFileTypeService.create(data).toPromise().then(rs => {
                            let result = rs as ApiReturnModel
                            if (result.code == 0) {
                                createMes = 0
                            }
                            else {
                                createMes = 1
                            }
                        })
                    }
                }
            }
        }
        if (this.createCheck > 0) {
            if (createMes == 0) {
                this.toast.success(this.translate.instant("create-success"));
            }
            else {
                this.toast.error(this.translate.instant("create-failed"));
            }
        }

        if (this.updateCheck > 0) {
            if (updateMes == 0 && this.updateCount > 0) {
                this.toast.success(this.translate.instant("update-success"));
            }
            else {
                this.toast.error(this.translate.instant("update-failed"))
            }
        }

        this.loadData()
        this.notifyModal.isLoading = false
        this.notifyModal.close();
    }

    syncConfig() {
        this.isLoading = true
        this.getListFromLgspMC_SCT()
    }
}
