import { Component, Input, OnInit, SimpleChange, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AdministrativeDocumentTypeService } from '../../../shared/services/administrative-document-type-category.service';
import { AdministrativeDocumentTypeModel } from '../../../shared/models/administrative-document-type';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { ConfirmSyncModalComponent } from '@app/reused/confirm-sync-modal/confirm-sync-modal.component';
import { LgspAdmstrDocType } from '@app/pages/category/shared/models/lgsp.model';
import { LgspService } from '@app/pages/category/shared/services/lgsp.service';
import { TranslateService } from '@ngx-translate/core';
import { formatDate } from '@angular/common';

@Component({
    selector: 'app-administrative-document-type',
    templateUrl: './administrative-document-type.component.html',
    styleUrls: ['./administrative-document-type.component.scss']
})
export class AdministrativeDocumentTypeComponent implements OnInit {
    allAdministrativeDocumentTypes: AdministrativeDocumentTypeModel[] = [];
    listAdmstrDocTypeSync: AdministrativeDocumentTypeModel[] = [];
    //pagination
    page: number = 1;
    pageSize: number = 10;

    sortBy: string = 'code';
    sortOrder: string = 'asc';
    searchKey: string = "";

    // sync modal
    @ViewChild(ConfirmSyncModalComponent) notifyModal;
    title: string;
    subTitle: string;
    modalType: string;

    lgspList: LgspAdmstrDocType[] = []
    isLoading: boolean
    isHide: boolean = true
    //
    createCount: number = 0;
    updateCount: number = 0;
    createCheck: number
    updateCheck: number
    //
    isSearch: boolean = false;
    constructor(public authService: AuthService, private router: Router,
        private admstrDocTypeService: AdministrativeDocumentTypeService,
        public toast: ToastrService,
        private userPermService: UserPermissionService,
        private lgspService: LgspService,
        private translate: TranslateService) { }

    ngOnInit(): void {
        this.loadData(this.sortBy, this.sortOrder, this.searchKey);
    }

    ngOnChanges(changes: SimpleChange) {
        this.loadData(this.sortBy, this.sortOrder, this.searchKey);
    }

    isAdmin() {
        return this.userPermService.isAdmin()
    }

    loadData(sortBy: string, sortOrder: string, searchKey: string) {
        try {
            this.admstrDocTypeService.searchAdministrativeDocumentTypes(sortBy, sortOrder, searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.allAdministrativeDocumentTypes = result.data;
                    if (this.isSearch == false) {
                        this.listAdmstrDocTypeSync = this.allAdministrativeDocumentTypes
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

    search($event: any) {
        this.searchKey = $event.search_string
        this.isSearch = true
        this.loadData(this.sortBy, this.sortOrder, this.searchKey)
    }

    getListFromLgspNGSP() {
        let sub = this.lgspService.getListFromNGSP('Category/MaTenVanBanHanhChinh').subscribe(rs => {
            if (result.code == 0) {
                var result = rs as ApiReturnModel
                this.lgspList = JSON.parse(result.data) as LgspAdmstrDocType[]
                this.notify()
                this.notifyModal.open();
                this.isLoading = false;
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
        }, 5000);
    }

    async submit() {
        this.notifyModal.isLoading = true

        if (this.createCheck == 0 && this.updateCheck == 0) {
            this.notifyModal.close();
            return this.toast.info(this.translate.instant("no-data-need-sync"));
        }
        let createMes = 0
        let updateMes = 0
        for (let lgsp of this.lgspList) {
            let data = {
                'code': lgsp.MaLoaiVanBan.toString(),
                'name': lgsp.TenLoaiVanBan.toString(),
                'lgspId': lgsp.MaLoaiVanBan.toString(),
                'promugate': lgsp.QdBanHanhQdSuaDoi.toString(),
                'promugateAgency': lgsp.CoQuanBanHanhQd.toString(),
                'promugateDate': lgsp.NgayBanHanhQd.toString(),
                'abbreviation': lgsp.ChuVietTat.toString(),
                'syncStatus': '1',
                'syncDate': formatDate(new Date(), 'yyyy/MM/dd HH:mm:ss', 'en-US')
            }
            if (this.listAdmstrDocTypeSync.length == 0) {
                await this.admstrDocTypeService.create(data).toPromise().then(rs => {
                    let result = rs as ApiReturnModel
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
                for (let legalDocType of this.listAdmstrDocTypeSync) {
                    if (legalDocType.lgspId == lgsp.MaLoaiVanBan) {
                        exist = 1;
                        if (!(legalDocType.code == lgsp.MaLoaiVanBan
                            && legalDocType.name == lgsp.TenLoaiVanBan
                            && legalDocType.promulgate == lgsp.QdBanHanhQdSuaDoi
                            && legalDocType.promulgateAgency == lgsp.CoQuanBanHanhQd
                            && legalDocType.promulgateDate == lgsp.NgayBanHanhQd
                            && legalDocType.abbreviation == lgsp.ChuVietTat)) {
                            await this.admstrDocTypeService.update(data, legalDocType.id).toPromise().then(rs => {
                                let result = rs as ApiReturnModel;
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
                    await this.admstrDocTypeService.create(data).toPromise().then(rs => {
                        let result = rs as ApiReturnModel;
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

        this.loadData(this.sortBy, this.sortOrder, this.searchKey);
        this.notifyModal.isLoading = false
        this.notifyModal.close();
    }

    notify() {
        let exist = 0
        this.notifyModal.listItem = []
        for (let lgsp of this.lgspList) {
            if (this.listAdmstrDocTypeSync.length == 0) {
                this.createCount++
                // show list in modal
                lgsp.PhanLoai = "Tạo mới"
                this.notifyModal.listItem = this.lgspList
            }
            else {
                for (let legalDocType of this.listAdmstrDocTypeSync) {
                    if (legalDocType.lgspId == lgsp.MaLoaiVanBan) {
                        exist = 1;
                        if (!(legalDocType.code == lgsp.MaLoaiVanBan
                            && legalDocType.name == lgsp.TenLoaiVanBan
                            && legalDocType.promulgate == lgsp.QdBanHanhQdSuaDoi
                            && legalDocType.promulgateAgency == lgsp.CoQuanBanHanhQd
                            && legalDocType.promulgateDate == lgsp.NgayBanHanhQd
                            && legalDocType.abbreviation == lgsp.ChuVietTat)) {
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
            'Mã': item.MaLoaiVanBan,
            'Tên': item.TenLoaiVanBan,
            'Quyết định': item.QdBanHanhQdSuaDoi,
            'Cơ quan ban hành': item.CoQuanBanHanhQd,
            'Ngày ban hành': item.NgayBanHanhQd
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
        this.getListFromLgspNGSP()
    }
}
