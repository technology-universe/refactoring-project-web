import { Component, Input, OnInit, SimpleChange, Output, EventEmitter, ViewChild } from '@angular/core';
import { ProvinceModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AdministrativeUnitService } from '../../../shared/services/administrative-unit.service';
import { BasicService } from '@core/services/basic/basic.service';
import { Router, ActivatedRoute } from '@angular/router'
import { TranslateService } from '@ngx-translate/core';
import { formatDate } from '@angular/common';
import { LgspProvince } from '@app/pages/category/shared/models/lgsp.model';
import { LgspService } from '@app/pages/category/shared/services/lgsp.service';
import { ConfirmSyncModalComponent } from '@app/reused/confirm-sync-modal/confirm-sync-modal.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
    selector: 'app-level1',
    templateUrl: './level1.component.html',
    styleUrls: ['./level1.component.scss']
})
export class Level1Component implements OnInit {
    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
    listProvince: ProvinceModel[] = []
    listProvinceSync : ProvinceModel[] = []
    //pagination
    page: number = 1;
    pageSize: number = 10;

    searchKey: string = ""

    sortBy: string = 'code'
    sortOrder: string = 'asc'
    //
    createCount: number = 0;
    updateCount: number = 0;
    createCheck: number
    updateCheck: number
    //
    title: string;
    subTitle: string;
    modalType: string;

    lgspList: LgspProvince[] = []
    // ẩn nút chi tiết modal
    isHide: boolean
    isLoading: boolean;
    isSearch: boolean = false;
    @ViewChild(ConfirmSyncModalComponent) notifyModal;

    // CRUD
    @Input() active: string;
    @Output() action = new EventEmitter<any>();
    
    constructor(public authService: AuthService, private routerService: Router, private service: AdministrativeUnitService, public toast: ToastrService,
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
        // this.getListFromLgspDVC()
    }

    ngOnChanges(changes: SimpleChange) {
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    isAdmin() {
        return this.userPermService.isAdmin()
    }

    reload(){
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }
    getProvince(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.getProvince(sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listProvince = result['data']
                if (this.isSearch == false) {
                    this.listProvinceSync = this.listProvince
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
        this.getProvince(sortBy, sortOrder, searchKey)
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
        let sub = this.lgspService.getLGSP_DVCQG('LayDanhMucTinhThanh').subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code == 0) {
                var rs = JSON.parse(result.data.toString())
                this.lgspList = rs as LgspProvince[]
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
        }, 30000);
    }

    //
    async submit() {
        if (this.createCheck == 0 && this.updateCheck == 0) {
            this.notifyModal.close();
            return this.toast.info(this.translate.instant("no-data-need-sync"));
        }

        let createMes = 0
        let updateMes = 0
        for (let lgsp of this.lgspList) {
            let data = {
                'code': lgsp.MATINHTHANH.toString(),
                'name': lgsp.TENTINHTHANH.toString(),
                'lgspId': lgsp.MATINHTHANH.toString(),
                'syncStatus': '1',
                'syncDate': formatDate(new Date(), 'yyyy/MM/dd HH:mm:ss', 'en-US')
            } as ProvinceModel
            if (this.listProvinceSync.length == 0) {
                await this.service.createProvince(data).then(rs => {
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
                for (let province of this.listProvinceSync) {
                    if (province.lgspId == lgsp.MATINHTHANH) {
                        exist = 1;
                        if (!(province.code == lgsp.MATINHTHANH && province.name == lgsp.TENTINHTHANH)) {
                            await this.service.updateProvince(data, province.id).then(rs => {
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
                    await this.service.createProvince(data).then(rs => {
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
                this.toast.success(this.translate.instant("category-province-create-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-province-create-failed"));
            }
        }

        if (this.updateCheck > 0) {
            if (updateMes == 0) {
                this.toast.success(this.translate.instant("category-province-update-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-province-update-failed"))
            }
        }

        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
        this.notifyModal.close();
    }

    notify() {
        let exist = 0
        this.notifyModal.listItem = []
        for (let lgsp of this.lgspList) {
            if (this.listProvinceSync.length == 0) {
                this.createCount++
                // show list in modal
                lgsp.PHANLOAI = "Tạo mới"
                this.notifyModal.listItem = this.lgspList
            }
            else {
                for (let province of this.listProvinceSync) {
                    if (province.lgspId == lgsp.MATINHTHANH) {
                        exist = 1;
                        if (!(province.code == lgsp.MATINHTHANH && province.name == lgsp.TENTINHTHANH)) {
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
            'Mã tỉnh thành': item.MATINHTHANH,
            'Tên tỉnh thành': item.TENTINHTHANH,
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
    // CRUD
    detail(province:ProvinceModel) {
        // this._detailModal.open();
        let actionModel = {
            data: province,
            type:'detail'
        }
        this.action.emit(actionModel);
    }
    create() {
        // this._actionModal.open(null,'create', active);
        let actionModel = {
            data: null,
            type:'create'
        }
        this.action.emit(actionModel);
    }
    update(province:any) {
        // this._actionModal.open(ward,'update', active);
        let actionModel = {
            data: province,
            type:'update'
        }
        this.action.emit(actionModel);
    }
    delete(province:any){
        let actionModel = {
            data: province,
            type:'delete'
        }
        this.action.emit(actionModel);
    }

}
