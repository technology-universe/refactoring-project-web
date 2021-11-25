import { Component, Input, OnInit, SimpleChange, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LegalDocumentTypeService } from '../../../shared/services/legal-document-type-category.service';
import { LegalDocumentTypeModel } from '../../../shared/models/legal-document-type';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { ConfirmSyncModalComponent } from '@app/reused/confirm-sync-modal/confirm-sync-modal.component';
import { LgspService } from '@app/pages/category/shared/services/lgsp.service';
import { TranslateService } from '@ngx-translate/core';
import { LgspLegalDocType } from '@app/pages/category/shared/models/lgsp.model';
import { formatDate } from '@angular/common';

@Component({
    selector: 'app-legal-document-type',
    templateUrl: './legal-document-type.component.html',
    styleUrls: ['./legal-document-type.component.scss']
})
export class LegalDocumentTypeComponent implements OnInit {
    allLegalDocumentTypes: LegalDocumentTypeModel[] = [];
    listLegalDocTypeSync: LegalDocumentTypeModel[] = []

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

    lgspList: LgspLegalDocType[] = []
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
        private legalDocumentTypeService: LegalDocumentTypeService,
        public toast: ToastrService, private userPermService: UserPermissionService,
        private lgspService: LgspService, private translate: TranslateService) { }

    ngOnInit(): void {
        this.loadData();
    }

    ngOnChanges(changes: SimpleChange) {
        this.loadData();
    }

    isAdmin() {
        return this.userPermService.isAdmin()
    }

    loadData() {
        try {
            this.legalDocumentTypeService.getAllLegalDocumentTypes(this.sortBy, this.sortOrder, this.searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.allLegalDocumentTypes = result.data;
                    if (this.isSearch == false) {
                        this.listLegalDocTypeSync = this.allLegalDocumentTypes
                    }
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

    search($event: any) {
        this.searchKey = $event.search_string
        this.isSearch = true
        this.loadData()
    }

    getListFromLgspNGSP() {
        let sub = this.lgspService.loginDVC_MC().subscribe(res => {
            let result = res as ApiReturnModel
            if (result.code == 0) {
                this.lgspService.getListFromNGSP('Category/MaTenVanBanTheoQDPL').subscribe(rs => {
                    var result = rs as ApiReturnModel
                    this.lgspList = JSON.parse(result.data) as LgspLegalDocType[]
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
                'note': lgsp.GhiChu.toString(),
                'syncStatus': '1',
                'syncDate': formatDate(new Date(), 'yyyy/MM/dd HH:mm:ss', 'en-US')
            }
            if (this.listLegalDocTypeSync.length == 0) {
                await this.legalDocumentTypeService.create(data).toPromise().then(rs => {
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
                for (let legalDocType of this.listLegalDocTypeSync) {
                    if (legalDocType.lgspId == lgsp.MaLoaiVanBan) {
                        exist = 1;
                        if (!(legalDocType.code == lgsp.MaLoaiVanBan 
                            && legalDocType.name == lgsp.TenLoaiVanBan
                            && legalDocType.promulgate == lgsp.QdBanHanhQdSuaDoi
                            && legalDocType.promulgateAgency == lgsp.CoQuanBanHanhQd
                            && legalDocType.promulgateDate == lgsp.NgayBanHanhQd
                            && legalDocType.note == lgsp.GhiChu)) {
                            await this.legalDocumentTypeService.update(data, legalDocType.id).toPromise().then(rs => {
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
                    await this.legalDocumentTypeService.create(data).toPromise().then(rs => {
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
                this.toast.success(this.translate.instant("category-admstrproced-sector-create-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-admstrproced-sector-create-failed"));
            }
        }

        if (this.updateCheck > 0) {
            if (updateMes == 0 && this.updateCount > 0) {
                this.toast.success(this.translate.instant("category-admstrproced-sector-update-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-admstrproced-sector-update-failed"))
            }
        }

        this.loadData()
        this.notifyModal.isLoading = false
        this.notifyModal.close();
    }

    notify() {
        let exist = 0
        this.notifyModal.listItem = []
        for (let lgsp of this.lgspList) {
            if (this.listLegalDocTypeSync.length == 0) {
                this.createCount++
                // show list in modal
                lgsp.PhanLoai = "Tạo mới"
                this.notifyModal.listItem = this.lgspList
            }
            else {
                for (let legalDocType of this.listLegalDocTypeSync) {
                    if (legalDocType.lgspId == lgsp.MaLoaiVanBan) {
                        exist = 1;
                        if (!(legalDocType.code == lgsp.MaLoaiVanBan 
                                && legalDocType.name == lgsp.TenLoaiVanBan
                                && legalDocType.promulgate == lgsp.QdBanHanhQdSuaDoi
                                && legalDocType.promulgateAgency == lgsp.CoQuanBanHanhQd
                                && legalDocType.promulgateDate == lgsp.NgayBanHanhQd
                                && legalDocType.note == lgsp.GhiChu)) {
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
