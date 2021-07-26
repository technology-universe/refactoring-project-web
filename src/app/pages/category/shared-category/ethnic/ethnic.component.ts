import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router, ActivatedRoute } from '@angular/router'
import { EthnicModel } from '../../shared/models/ethnic.model';
import { EthnicService } from '../../shared/services/ethnic.service';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { LgspEthnic } from '../../shared/models/lgsp.model';
import { formatDate } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { LgspService } from '@app/pages/category/shared/services/lgsp.service';

@Component({
    selector: 'app-ethnic',
    templateUrl: './ethnic.component.html',
    styleUrls: ['./ethnic.component.scss']
})
export class EthnicComponent implements OnInit {

    //pagination
    page: number
    pageSize: number = 10;
    listEthnic: EthnicModel[] = []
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

    lgspList: LgspEthnic[] = []

    @ViewChild(ConfirmModalComponent) notifyModal;

    constructor(private router: Router, private service: EthnicService, public toast: ToastrService,
        private basicService: BasicService, public activatedRoute: ActivatedRoute, 
        public translate: TranslateService, private lgspService: LgspService) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sortOrder = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "code";
        })
    }

    ngOnInit(): void {
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
        this.getListFromLgsp()
    }

    getEthnic(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.getEthnic(sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listEthnic = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

    loadData(sortOrder: string, sortBy: string, searchKey: string) {
        try {
            this.changeUrl();
            this.getEthnic(sortBy, sortOrder, searchKey);
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    search($event) {
        this.page = 1
        this.searchKey = $event['search_string']
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    changeUrl() {
        let currentUrl = window.location.pathname;
        let data = [{
            key: "page",
            value: this.page
        }, {
            key: "sort",
            value: this.sortOrder
        }, {
            key: "sortBy",
            value: this.sortBy
        }, {
            key: "searchKey",
            value: this.searchKey
        }] as ChangeURLModel[];
        this.basicService.replaceUrlParams(currentUrl, data);
    }

    changePage($event) {
        this.page = $event as number;
        this.changeUrl()
    }

    getListFromLgsp(){
        this.lgspService.loginLgsp().subscribe(res => {
            console.log(res)
            // if (res['error_code'] === "0"){
            //     this.lgspService.getListFromLgsp(res['session'], 'LayDanhMucDanToc').subscribe(data => {
            //         var result = data["result"]
            //         this.lgspList = JSON.parse(result) as LgspEthnic[] 
            //         console.log(this.lgspList)
            //     })    
            // }
        })
    }
    // 
    async submit() {
        let createMes = 0
        let updateMes = 0
        for (let lgsp of this.lgspList) {
            let data = {
                'code': lgsp.MADANTOC.toString(),
                'name': lgsp.TENGOI.toString(),
                'lgspId': lgsp.MADANTOC.toString(),
                'syncStatus': '1',
                'syncDate': formatDate(new Date(), 'yyyy/MM/dd HH:mm:ss', 'en-US')
            } as EthnicModel
            console.log(data)
            if (this.listEthnic.length == 0) {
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
                for (let ethnic of this.listEthnic) {
                    if (ethnic.lgspId == lgsp.MADANTOC) {
                        exist = 1;
                        if (!(ethnic.code == lgsp.MADANTOC && ethnic.name == lgsp.TENGOI)) {
                            await this.service.update(data, ethnic.id).then(rs => {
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
                this.toast.success(this.translate.instant("category-province-create-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-province-create-failed"));
            }
        }

        if (this.updateCheck > 0) {
            if (updateMes == 0 && this.updateCount > 0) {
                this.toast.success(this.translate.instant("category-province-update-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-province-update-failed"))
            }
        }

        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
        this.notifyModal.close();
    }
    // Thông báo
    notify() {
        let exist = 0
        for (let lgsp of this.lgspList) {
            if (this.listEthnic.length == 0) {
                this.createCount++
            }
            else {
                for (let ethnic of this.listEthnic) {
                    if (ethnic.lgspId == lgsp.MADANTOC) {
                        exist = 1;
                        if (!(ethnic.code == lgsp.MADANTOC && ethnic.name == lgsp.TENGOI)) {
                            this.updateCount++
                        }
                        break
                    }
                    else {
                        exist = 0
                    }
                }

                if (exist == 0) {
                    this.createCount++
                }
            }
        }
    }

    syncConfig() {
        this.notify()
        this.title = "warning-conflict-data";
        this.subTitle = this.translate.instant('database-vs-lgsp').replace("{0}", this.createCount).replace("{1}", this.updateCount)
        this.modalType = "normal";
        this.notifyModal.open();

        this.createCheck = this.createCount
        this.updateCheck = this.updateCount
        this.createCount = 0
        this.updateCount = 0
    }
}
