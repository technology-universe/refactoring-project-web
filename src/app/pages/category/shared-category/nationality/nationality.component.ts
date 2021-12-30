import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NationalityService } from '../../shared/services/nationality-category.service';
import { NationalityModel } from '../../shared/models/nationality.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { LgspService } from '@app/pages/category/shared/services/lgsp.service';
import { LgspNationality } from '../../shared/models/lgsp.model';
import { formatDate } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmSyncModalComponent } from '@app/reused/confirm-sync-modal/confirm-sync-modal.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';

@Component({
    selector: 'app-nationality',
    templateUrl: './nationality.component.html',
    styleUrls: ['./nationality.component.scss']
})
export class NationalityComponent implements OnInit {
    allNationalitys: NationalityModel[] = [];
    listNationalitySync: NationalityModel[] = [];
    page: number = 1;
    pageSize: number = 10;

    searchKey: string = "";
    sortBy: string = 'name';
    sortOrder: string = 'asc';

    //
    createCount: number = 0;
    updateCount: number = 0;
    createCheck: number
    updateCheck: number
    //
    title: string;
    subTitle: string;
    modalType: string;

    lgspList: LgspNationality[] = []
    isHide: boolean
    @ViewChild(ConfirmSyncModalComponent) notifyModal;
    isLoading: boolean;
    isSearch: boolean = false;
    constructor(public authService: AuthService, private router: Router, private nationalityService: NationalityService,
        public toast: ToastrService, private lgspService: LgspService, 
        public translate: TranslateService, private userPermService: UserPermissionService) { }

    ngOnInit(): void {
        this.searchData(this.sortOrder, this.sortBy, this.searchKey);
    }

    isAdmin() {
        return this.userPermService.isAdmin()
    }

    searchData(sortOrder: string, sortBy: string, searchKey: string) {
        try {
            this.nationalityService.searchNationalitys(sortBy, sortOrder, searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.allNationalitys = result.data;
                    if (this.isSearch == false) {
                        this.listNationalitySync = this.allNationalitys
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
        this.isSearch = true
        this.searchKey = $event['search_string']
        
        this.searchData(this.sortOrder, this.sortBy, this.searchKey);
    }

    getListFromLgspDVC() {
        let sub = this.lgspService.getLGSP_DVCQG('LayDanhMucQuocGia').subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code == 0) {
                var rs = JSON.parse(result.data.toString())
                this.lgspList = rs as LgspNationality[]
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
    //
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
                'code2': lgsp.MAQUOCGIA.toString(),
                'name': lgsp.TEN.toString(),
                'lgspId': lgsp.MAQUOCGIA.toString(),
                'syncStatus': '1',
                'syncDate': formatDate(new Date(), 'yyyy/MM/dd HH:mm:ss', 'en-US')
            } as NationalityModel
            if (this.listNationalitySync.length == 0) {
                await this.nationalityService.create(data).then(rs => {
                    if (rs['code'] == 0) {
                        createMes = 0
                    }
                    else {
                        createMes = 1
                    }
                })
            }
            else {
                let exist = 0
                for (let nation of this.listNationalitySync) {
                    if (nation.lgspId == lgsp.MAQUOCGIA) {
                        exist = 1;
                        if (!(nation.code2 == lgsp.MAQUOCGIA && nation.name == lgsp.TEN)) {
                            await this.nationalityService.update(data, nation.id).then(rs => {
                                if (rs['code'] == 0) {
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
                    await this.nationalityService.create(data).then(rs => {
                        if (rs['code'] == 0) {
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
                this.toast.success(this.translate.instant("category-nationality-create-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-nationality-create-failed"));
            }
        }

        if (this.updateCheck > 0) {
            if (updateMes == 0) {
                this.toast.success(this.translate.instant("category-nationality-update-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-nationality-update-failed"))
            }
        }

        this.searchData(this.sortOrder, this.sortBy, this.searchKey);
        this.notifyModal.isLoading = false
        this.notifyModal.close();
    }

    notify() {
        let exist = 0
        this.notifyModal.listItem = []
        for (let lgsp of this.lgspList) {
            if (this.listNationalitySync.length == 0) {
                this.createCount++
                // show list in modal
                lgsp.PHANLOAI = "Tạo mới"
                this.notifyModal.listItem = this.lgspList
            }
            else {
                for (let nation of this.listNationalitySync) {
                    if (nation.lgspId == lgsp.MAQUOCGIA) {
                        exist = 1;
                        if (!(nation.code2 == lgsp.MAQUOCGIA && nation.name == lgsp.TEN)) {
                            this.updateCount++
                            // show list in modal
                            lgsp.PHANLOAI = "Cập nhật"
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
                    lgsp.PHANLOAI = "Tạo mới"
                    this.notifyModal.listItem.push(lgsp)
                }
            }
        }
        this.notifyModal.listItem.sort((a: any, b: any) => (a.PHANLOAI < b.PHANLOAI ? -1 : 1))
        this.notifyModal.listItem = this.notifyModal.listItem.map(item => ({
            'Mã quốc gia, quốc tịch': item.MAQUOCGIA,
            'Tên quốc gia, quốc tịch': item.TEN,
            'Phân loại': item.PHANLOAI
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
}
