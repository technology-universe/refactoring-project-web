import { Component, OnInit, ViewChild, Input, SimpleChange } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { Router, ActivatedRoute } from '@angular/router'
import { LgspService } from '@app/pages/category/shared/services/lgsp.service';
import { LgspAdmstrProcedSectorModel } from '../../../shared/models/lgsp.model'
import { formatDate } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmSyncModalComponent } from '@app/reused/confirm-sync-modal/confirm-sync-modal.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { AdmstrProcedSectorService } from '@app/pages/category/shared/services/admstr-proced-sector.service';
import { AdmstrProcedSectorModel } from '@app/pages/category/shared/models/admstr-proced-sector.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { environment } from '@env/environment';
@Component({
    selector: 'app-sector',
    templateUrl: './sector.component.html',
    styleUrls: ['./sector.component.scss']
})
export class SectorComponent implements OnInit {
    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

    //pagination
    page: number = 1;
    pageSize: number = 10;

    //
    createCount: number = 0;
    updateCount: number = 0;
    createCheck: number
    updateCheck: number
    //
    @ViewChild(ConfirmSyncModalComponent) notifyModal;

    title: string;
    subTitle: string;
    modalType: string;
    environment = environment;
    sector = "AdmstrProcedSector"

    lgspList: LgspAdmstrProcedSectorModel[] = []
    listSector: AdmstrProcedSectorModel[] = []
    listSectorSync: AdmstrProcedSectorModel[] = []
    searchKey: string = "";

    sortBy: string = 'code'
    sortOrder: string = 'asc'
    isHide: boolean
    isSearch: boolean = false;
    constructor(public authService: AuthService, private routerService: Router, private service: AdmstrProcedSectorService, public toast: ToastrService,
        private basicService: BasicService, public activatedRoute: ActivatedRoute,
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
    }

    ngOnChanges(changes: SimpleChange) {
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    isAdmin() {
        return this.userPermService.isAdmin()
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.getAdmstrProcedSector(sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listSector = result['data']
                if (!this.isSearch) {
                    this.listSectorSync = this.listSector
                }
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    loadData(sortOrder: string, sortBy: string, searchKey: string) {
        this.getList(sortBy, sortOrder, searchKey);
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
        this.isSearch = true
        this.searchKey = $event['search_string'];

        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    getListFromLgspDVC() {
        this.lgspService.getLGSP_DVCQG('LayDanhMucLinhVuc').subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code == 0) {
                var rs = JSON.parse(result.data.toString())
                this.lgspList = rs as LgspAdmstrProcedSectorModel[]
                this.notify()

                this.notifyModal.open();  
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(this.translate.instant('category-sync-error'));
            }
        })
        // this.lgspService.loginDVC_MC().subscribe(res => {
        //     let result = res as ApiReturnModel
        //     if (result.code == 0) {
        //         let body = {
        //             key: "MOTCUA",
        //             secretkey: "AxKENhdZRI/GkWzxmxlOAmGrZdysLUlgyh9p7Y8x5",
        //             DonViID: "3"
        //         }
        //         this.lgspService.getListFromDVC_MC('WSDanhSachLinhVuc', result.data, body).subscribe(data => {
        //             let result = data["resultObject"]
        //             this.lgspList = JSON.parse(result) as LgspAdmstrProcedSectorModel[]
        //             this.lgspList = this.lgspList.filter(s => s.LinhVucID != '20692')
        //             this.notify()
        //             this.notifyModal.open();
        //             this.isLoading = false;
        //         })
        //     }
        //     else {
        //         this.isLoading = false;
        //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(this.translate.instant('category-sync-error'));
        //     }
        // })

        // setTimeout(() => {
        //     if (this.lgspList.length == 0) {
        //         sub.unsubscribe()
        //         this.toast.error(this.translate.instant('category-sync-error'));
        //     }
        // }, 30000);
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
                'code': lgsp.MALINHVUC.toString(),
                'name': lgsp.TENLINHVUC.toString(),
                'syncStatus': '1',
                'syncDate': formatDate(new Date(), 'yyyy/MM/dd HH:mm:ss', 'en-US')
            } as AdmstrProcedSectorModel
            if (this.listSectorSync.length == 0) {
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
                for (let sector of this.listSectorSync) {
                    if (sector.code == lgsp?.MALINHVUC && sector.name == lgsp?.TENLINHVUC) {
                        exist = 1;
                        break;
                    } else if ((sector.code == lgsp?.MALINHVUC && sector.name != lgsp?.TENLINHVUC) || (sector.code != lgsp?.MALINHVUC && sector.name == lgsp?.TENLINHVUC)) {
                        exist = 1;
                        await this.service.update(data, sector.id).then(rs => {
                            if (rs['code'] == 0) {
                                updateMes = 0
                            }
                            else {
                                updateMes = 1
                            }
                        })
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
                this.toast.success(this.translate.instant("category-admstrproced-sector-create-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-admstrproced-sector-create-failed"));
            }
        }

        if (this.updateCheck > 0) {
            if (updateMes == 0) {
                this.toast.success(this.translate.instant("category-admstrproced-sector-update-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-admstrproced-sector-update-failed"))
            }
        }

        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
        this.notifyModal.isLoading = false;
        this.notifyModal.close();
    }

    notify() {
        let exist = 0
        this.notifyModal.listItem = []
        for (let lgsp of this.lgspList) {
            if (this.listSectorSync.length == 0) {
                this.createCount++
                lgsp.PhanLoai = "Tạo mới"
                this.notifyModal.listItem = this.lgspList
            }
            else {
                for (let sector of this.listSectorSync) {
                    if (sector.code == lgsp?.MALINHVUC && sector.name == lgsp?.TENLINHVUC) {
                        exist = 1;
                        break;
                    } else if ((sector.code == lgsp?.MALINHVUC && sector.name != lgsp?.TENLINHVUC) || (sector.code != lgsp?.MALINHVUC && sector.name == lgsp?.TENLINHVUC)) {
                        exist = 1;
                        this.updateCount++
                        lgsp.PhanLoai = "Cập nhật"
                        this.notifyModal.listItem.push(lgsp)
                        // if (!(sector.code == lgsp?.MALINHVUC && sector.name == lgsp?.TENLINHVUC)) {
                        //     this.updateCount++
                        //     lgsp.PhanLoai = "Cập nhật"
                        //     this.notifyModal.listItem.push(lgsp)
                        // }
                        break
                    }
                    else {
                        exist = 0
                    }
                }

                if (exist == 0) {
                    this.createCount++
                    lgsp.PhanLoai = "Tạo mới"
                    this.notifyModal.listItem.push(lgsp)
                }
            }
        }
        this.notifyModal.listItem.sort((a: any, b: any) => (a.PhanLoai < b.PhanLoai ? -1 : 1))
        this.notifyModal.listItem = this.notifyModal.listItem.map(item => ({
            'Mã lĩnh vực': item?.MALINHVUC,
            'Tên lĩnh vực': item?.TENLINHVUC,
            'Mã ngành': item?.MANGANH,
            'Phân loại': item?.PhanLoai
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
        this.getListFromLgspDVC()
    }
}
