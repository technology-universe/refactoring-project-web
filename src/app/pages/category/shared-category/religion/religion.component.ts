import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ReligionService } from '../../shared/services/religion.service'
import { ReligionModel } from '../../shared/models/religion.model';
import { BasicService } from '@core/services/basic/basic.service';
import { formatDate } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { LgspReligion } from '../../shared/models/lgsp.model';
import { LgspService } from '@app/pages/category/shared/services/lgsp.service';
import { ConfirmSyncModalComponent } from '@app/reused/confirm-sync-modal/confirm-sync-modal.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';

@Component({
    selector: 'app-religion',
    templateUrl: './religion.component.html',
    styleUrls: ['./religion.component.scss']
})
export class ReligionComponent implements OnInit {

    //pagination
    page: number
    pageSize: number = 10;

    listReligion: ReligionModel[] = []
    listReligionSync: ReligionModel[] = []
    searchKey: string = ""
    sortBy: string = 'code'
    sortOrder: string = 'asc'
    // 
    createCount: number = 0;
    updateCount: number = 0;
    createCheck: number
    updateCheck: number
    // modal
    title: string;
    subTitle: string;
    modalType: string;

    lgspList: LgspReligion[] = []
    isHide: boolean
    @ViewChild(ConfirmSyncModalComponent) notifyModal;
    isLoading: boolean;
    isSearch: boolean = false;
    constructor(public authService: AuthService, private router: Router, private service: ReligionService, public toast: ToastrService,
        private basicService: BasicService, public activatedRoute: ActivatedRoute,
        public translate: TranslateService, private lgspService: LgspService,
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
    }

    isAdmin() {
        return this.userPermService.isAdmin()
    }

    getReligion(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.getReligion(sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listReligion = result['data']
                if (this.isSearch == false) {
                    this.listReligionSync = this.listReligion
                }
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
            else this.toast.error(error.statusText);
        })
    }

    search($event) {
        this.page = 1
        this.isSearch = true
        this.searchKey = $event.search_string
        
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    loadData(sortOrder: string, sortBy: string, searchKey: string) {
        try {
            this.getReligion(sortBy, sortOrder, searchKey);

        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    changePage($event) {
        this.page = $event as number;
    }

    getListFromLgspDVC() {
        let sub = this.lgspService.getLGSP_DVCQG('LayDanhMucTonGiao').subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code == 0) {
                var rs = JSON.parse(result.data.toString())
                this.lgspList = rs as LgspReligion[]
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
                'code': lgsp.TONGIAO.toString(),
                'name': lgsp.TENTONGIAO.toString(),
                'lgspId': lgsp.TENTONGIAO.toString(),
                'syncStatus': '1',
                'syncDate': formatDate(new Date(), 'yyyy/MM/dd HH:mm:ss', 'en-US')
            } as ReligionModel
            if (this.listReligionSync.length == 0) {
                await this.service.create(data).then(rs => {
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
                for (let religion of this.listReligionSync) {
                    if (religion.lgspId == lgsp.TONGIAO) {
                        exist = 1;
                        if (!(religion.code == lgsp.TONGIAO && religion.name == lgsp.TENTONGIAO)) {
                            await this.service.update(data, religion.id).then(rs => {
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
                    await this.service.create(data).then(rs => {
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
                this.toast.success(this.translate.instant("category-religion-create-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-religion-create-failed"));
            }
        }

        if (this.updateCheck > 0) {
            if (updateMes == 0) {
                this.toast.success(this.translate.instant("category-religion-update-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-religion-update-failed"))
            }
        }

        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
        this.notifyModal.isLoading = false
        this.notifyModal.close();
    }

    notify() {
        let exist = 0
        this.notifyModal.listItem = []
        for (let lgsp of this.lgspList) {
            if (this.listReligionSync.length == 0) {
                this.createCount++
                // show list in modal
                lgsp.PHANLOAI = "Tạo mới"
                this.notifyModal.listItem = this.lgspList
            }
            else {
                for (let gender of this.listReligionSync) {
                    if (gender.lgspId == lgsp.TONGIAO) {
                        exist = 1;
                        if (!(gender.code == lgsp.TONGIAO && gender.name == lgsp.TENTONGIAO)) {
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
            'Mã tôn giáo': item.TONGIAO,
            'Tên tôn giáo': item.TENTONGIAO,
            'Phân loại': item.PHANLOAI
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

    syncConfig() {
        this.isLoading = true
        this.getListFromLgspDVC()
    }
}
