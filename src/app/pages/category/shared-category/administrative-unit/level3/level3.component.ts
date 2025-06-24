import { Component, OnInit, ViewChild, SimpleChanges, Input, Output, EventEmitter, ValueProvider } from '@angular/core';
import { DistrictModel, ProvinceModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';
import { AdministrativeUnitService } from '../../../shared/services/administrative-unit.service';
import { BasicService } from '@core/services/basic/basic.service';
import { LgspWard } from '@app/pages/category/shared/models/lgsp.model';
import { formatDate } from '@angular/common';
import { LgspService } from '@app/pages/category/shared/services/lgsp.service';
import { ConfirmSyncModalComponent } from '@app/reused/confirm-sync-modal/confirm-sync-modal.component';
import { isTemplateTail } from 'typescript';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { environment } from '@env/environment';


@Component({
    selector: 'app-level3',
    templateUrl: './level3.component.html',
    styleUrls: ['./level3.component.scss']
})
export class Level3Component implements OnInit {
    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

    // opSelect: any
    listDistrict: DistrictModel[] = []
    listProvince: ProvinceModel[] = []
    listWard: WardModel[] = []
    allWards: WardModel[] = []
    //pagination
    page: number = 1;
    pageSize: number = 10;

    // districtCode: string;
    provinceCode: string;
    provinceId: string;
    searchKey: string;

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
    environment = environment;
    level3 = "Ward"
    content: string;
    lgspList: LgspWard[] = []
    // ẩn nút chi tiết modal
    isHide: boolean
    // loading
    provinceValue: string
    @ViewChild(ConfirmSyncModalComponent) notifyModal;
    data:any;
    type:any;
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
        this.getProvince();
        this.provinceValue = environment.PROVINCE_CODE;
        this.provinceCode = environment.PROVINCE_CODE;
        // await this.getDistrict(this.provinceValue);
        // this.opSelect = '718';
        // await this.getWard(this.opSelect); 
        await this.getWardByProvinceId(this.provinceId); 
    }
    ngOnChanges(changes: SimpleChanges) {
        this.getWardByProvinceId(this.provinceId)
        // this.getWard(this.districtCode)
    }

    isAdmin() {
        return this.userPermService.isAdmin()
    }

    reload(){
        this.getWardByProvinceId(this.provinceId)
        // this.getWard(this.districtCode)
    }

    getProvince() {
        this.service.getProvince('name', 'asc', '').subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listProvince = result['data']
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }

    // async getDistrict(provinceCode: string) {
    //     this.opSelect = "";
    //     this.provinceCode = provinceCode;
    //     await this.service.getDistrictWithProviceCode(provinceCode, 'name', 'asc', '').toPromise().then(data => {
    //         let result = data as ApiReturnModel
    //         if (result.code === 0) {
    //             this.listDistrict = result['data']
    //             this.listWard = [] // Clear table khi chọn mới Tỉnh/thành phố
    //             this.opSelect = result.data?.length > 0 ? result.data[0].code : this.opSelect;
    //         }
    //         else {
    //             if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //         }
    //     })
    // }

    // async getWard(districtCode: string) {
    //     this.districtCode = districtCode
    //     await this.service.getWardWithDistrictCode(districtCode, this.sortBy, this.sortOrder, this.searchKey).toPromise().then(data => {
    //         let result = data as ApiReturnModel
    //         if (result.code === 0) {
    //             this.listWard = result['data']
    //         }
    //         else {
    //             if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //         }
    //     })
    // }

    getWardByProvinceId(provinceId: string) {
        this.provinceId = provinceId
        if (!provinceId) return;
        this.service.getWardByProvinceId(provinceId, this.sortBy, this.sortOrder, this.searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listWard = result['data']
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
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
        this.getWardByProvinceId(this.provinceId)
        // this.getWard(this.districtCode);
    }

    async getAllWard() {
        await this.service.getAllWard().toPromise().then(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.allWards = result['data']
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }

    getListFromLgspDVC() {
        this.lgspService.getLGSP_DVCQG('LayDanhMucPhuongXa').subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code == 0) {
                var rs = JSON.parse(result.data.toString())
                this.lgspList = rs as LgspWard[]
                this.notify()

                this.notifyModal.open();
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(this.translate.instant('category-sync-error'));
            }
        })

        // setTimeout(() => {
        //     if (this.lgspList.length == 0) {
        //         sub.unsubscribe()
        //         this.toast.error(this.translate.instant('category-sync-error'));
        //     }
        // }, 30000);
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
                'code': lgsp.MAPHUONGXA.toString(),
                'name': lgsp.TENPHUONGXA.toString(),
                'district': {
                    'code': lgsp.MAQUANHUYEN.toString()
                },
                'lgspId': lgsp.MAPHUONGXA.toString(),
                'syncStatus': '1',
                'syncDate': formatDate(new Date(), 'yyyy/MM/dd HH:mm:ss', 'en-US')
            }
            if (this.allWards.length == 0) {
                await this.service.createWard(data).then(rs => {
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
                for (let ward of this.allWards) {
                    if (ward.lgspId === lgsp.MAPHUONGXA.toString()) {
                        exist = 1;
                        if (!(ward.code === lgsp.MAPHUONGXA.toString() && ward.name === lgsp.TENPHUONGXA.toString())) {
                            await this.service.updateWard(data, ward.id).then(rs => {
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
                    await this.service.createWard(data).then(rs => {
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
                this.toast.success(this.translate.instant("category-ward-create-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-ward-create-failed"));
            }
        }

        if (this.updateCheck > 0) {
            if (updateMes == 0) {
                this.toast.success(this.translate.instant("category-ward-update-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-ward-update-failed"))
            }
        }

        await this.getWardByProvinceId(this.provinceId)
        // await this.getWard(this.districtCode)
        this.notifyModal.isLoading = false
        this.notifyModal.close();
    }

    notify() {
        let exist = 0

        this.notifyModal.listItem = []
        for (let lgsp of this.lgspList) {
            if (this.allWards.length == 0) {
                this.createCount++
                // show list in modal
                lgsp.PHANLOAI = "Tạo mới"
                this.notifyModal.listItem = this.lgspList
            }
            else {
                for (let ward of this.allWards) {
                    if (ward.lgspId == lgsp.MAPHUONGXA.toString()) {
                        exist = 1;
                        if (!(ward.code == lgsp.MAPHUONGXA && ward.name == lgsp.TENPHUONGXA)) {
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
            'Mã phường xã': item.MAPHUONGXA,
            'Tên phường xã': item.TENPHUONGXA,
            'Mã quận huyện': item.MAQUANHUYEN,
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
    async syncConfig() {
        await this.getAllWard()
        this.getListFromLgspDVC()
    }

    // CRUD
    detail(ward:WardModel) {
        // this._detailModal.open();
        let actionModel = {
            data: ward,
            provinceCode:this.provinceCode,
            provinceId:this.provinceId,
            // districtCode: this.districtCode,
            type:'detail'
        }
        this.action.emit(actionModel);
    }
    create() {
        // this._actionModal.open(null,'create', active);
        let actionModel = {
            data: null,
            type:'create',
            provinceCode: this.provinceCode,
            provinceId: this.provinceId,
            // districtCode: this.districtCode,
        }
        this.action.emit(actionModel);
    }
    update(ward:any) {
        // this._actionModal.open(ward,'update', active);
        let actionModel = {
            data: ward,
            type:'update',
            provinceCode:this.provinceCode,
            provinceId:this.provinceId,
            // districtCode: this.districtCode,
        }
        this.action.emit(actionModel);
    }
    delete(ward:any){
        let actionModel = {
            data: ward,
            type:'delete'
        }
        this.action.emit(actionModel);
    }


}
