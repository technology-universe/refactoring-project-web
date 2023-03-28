import { Component, OnInit, ViewChild, Input,Output, EventEmitter, SimpleChanges } from '@angular/core';
import { DistrictModel, ProvinceModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AdministrativeUnitService } from '../../../shared/services/administrative-unit.service';
import { BasicService } from '@core/services/basic/basic.service';
import { Router, ActivatedRoute } from '@angular/router'
import { LgspDistrict } from '@app/pages/category/shared/models/lgsp.model';
import { TranslateService } from '@ngx-translate/core';
import { formatDate } from '@angular/common';
import { LgspService } from '@app/pages/category/shared/services/lgsp.service';
import { ConfirmSyncModalComponent } from '@app/reused/confirm-sync-modal/confirm-sync-modal.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { environment } from '@env/environment';


@Component({
    selector: 'app-level2',
    templateUrl: './level2.component.html',
    styleUrls: ['./level2.component.scss']
})
export class Level2Component implements OnInit {
    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
    listDistrict: DistrictModel[] = []
    listProvince: ProvinceModel[] = []
    allDistricts: DistrictModel[] = []
    //pagination
    page: number = 1;
    pageSize: number = 10;

    provinceCode: string
    searchKey: string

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

    lgspList: LgspDistrict[] = []
    // ẩn nút chi tiết modal
    isHide: boolean
    provinceValue: string;
    isLoading: boolean;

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

    async ngOnInit(): Promise<void> {
        await this.getProvince()

        // default value
        this.provinceValue = environment.PROVINCE_CODE;
        await this.loadData(this.provinceValue)
    }

    ngOnChanges(changes: SimpleChanges) {
        this.loadData(this.provinceCode);
    }

    isAdmin() {
        return this.userPermService.isAdmin()
    }
    reload(){
        this.loadData(this.provinceCode);
    }
    async getProvince() {
        await this.service.getProvince('name', 'asc', '').toPromise().then(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listProvince = result['data']
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }

    async getDistrict(code: string) {
        this.provinceCode = code
        await this.service.getDistrictWithProviceCode(code, this.sortBy, this.sortOrder, this.searchKey).toPromise().then(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listDistrict = result['data']
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }

    async loadData(provinceCode: string) {
        this.page = 1;
        await this.getDistrict(provinceCode);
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
        
        this.getDistrict(this.provinceCode);
    }

    async getAllDistrict() {
        await this.service.getAllDistrict().toPromise().then(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.allDistricts = result['data']
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }

    getListFromLgspDVC() {
        let sub = this.lgspService.getLGSP_DVCQG('LayDanhMucQuanHuyen').subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code == 0) {
                var rs = JSON.parse(result.data.toString())
                this.lgspList = rs as LgspDistrict[]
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
        this.notifyModal.isLoading = true
        if (this.createCheck == 0 && this.updateCheck == 0) {
            this.notifyModal.close();
            return this.toast.info(this.translate.instant("no-data-need-sync"));
        }

        let createMes = 0
        let updateMes = 0
        for (let lgsp of this.lgspList) {
            let data = {
                'code': lgsp.MAQUANHUYEN.toString(),
                'name': lgsp.TENQUANHUYEN.toString(),
                'province': {
                    'code': lgsp.MATINHTHANH.toString()
                },
                'lgspId': lgsp.MAQUANHUYEN.toString(),
                'syncStatus': '1',
                'syncDate': formatDate(new Date(), 'yyyy/MM/dd HH:mm:ss', 'en-US')
            }
            if (this.allDistricts.length == 0) {
                this.service.createDistrict(data).then(rs => {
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
                for (let district of this.allDistricts) {
                    if (district.lgspId == lgsp.MAQUANHUYEN) {
                        exist = 1;
                        if (!(district.code == lgsp.MAQUANHUYEN && district.name == lgsp.TENQUANHUYEN)) {
                            await this.service.updateDistrict(data, district.id).then(rs => {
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
                    await this.service.createDistrict(data).then(rs => {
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
                this.toast.success(this.translate.instant("category-district-create-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-district-create-failed"));
            }
        }

        if (this.updateCheck > 0) {
            if (updateMes == 0) {
                this.toast.success(this.translate.instant("category-district-update-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-district-update-failed"))
            }
        }

        this.loadData(this.provinceCode);
        this.notifyModal.isLoading = false
        this.notifyModal.close();
    }

    notify() {
        let exist = 0
        this.notifyModal.listItem = []
        for (let lgsp of this.lgspList) {
            if (this.allDistricts.length == 0) {
                this.createCount++
                // show list in modal
                lgsp.PHANLOAI = "Tạo mới"
                this.notifyModal.listItem = this.lgspList
            }
            else {
                for (let district of this.allDistricts) {
                    if (district.lgspId == lgsp.MAQUANHUYEN) {
                        exist = 1;
                        if (!(district.code == lgsp.MAQUANHUYEN && district.name == lgsp.TENQUANHUYEN)) {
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
            'Mã quận huyện': item.MAQUANHUYEN,
            'Tên quận huyện': item.TENQUANHUYEN,
            'Mã tỉnh thành': item.MATINHTHANH,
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

    async syncConfig() {
        this.isLoading = true
        await this.getAllDistrict()
        await this.getListFromLgspDVC()
    }

    // CRUD
    detail(district:DistrictModel) {
        // this._detailModal.open();
        let actionModel = {
            data: district,
            type:'detail',
            provinceCode: this.provinceCode
        }
        this.action.emit(actionModel);
    }
    create() {
        // this._actionModal.open(null,'create', active);
        let actionModel = {
            data: null,
            type:'create',
            provinceCode: this.provinceCode
        }
        this.action.emit(actionModel);
    }
    update(district:any) {
        // this._actionModal.open(ward,'update', active);
        let actionModel = {
            data: district,
            type:'update',
            provinceCode: this.provinceCode
        }
        this.action.emit(actionModel);
    }
    delete(district:any){
        let actionModel = {
            data: district,
            type:'delete'
        }
        this.action.emit(actionModel);
    }

}
