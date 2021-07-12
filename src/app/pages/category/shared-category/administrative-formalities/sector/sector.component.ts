import { Component, OnInit, ViewChild, Input, SimpleChange } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { SectorService } from '../../../shared/services/sector.service'
import { SectorModel } from '../../../shared/models/sector.model'
import { BasicService } from '@core/services/basic/basic.service';
import { Router, ActivatedRoute } from '@angular/router'
import { LgspService } from '@app/pages/category/shared/services/lgsp.service';
import { LgspAdmstrProcedSectorModel } from '../../../shared/models/lgsp.model'
import { formatDate } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';

@Component({
    selector: 'app-sector',
    templateUrl: './sector.component.html',
    styleUrls: ['./sector.component.scss']
})
export class SectorComponent implements OnInit {

    //pagination
    page: number = 1;
    pageSize: number = 10;

    //
    createCount: number = 0;
    updateCount: number = 0;
    //
    @ViewChild(ConfirmModalComponent) notifyModal;

    title: string;
    subTitle: string;
    modalType: string;

    lgspList: LgspAdmstrProcedSectorModel[] = []
    listSector: SectorModel[] = []
    searchKey: string = "";

    sortBy: string = 'code'
    sortOrder: string = 'asc'
    constructor(private router: Router, private service: SectorService, public toast: ToastrService,
        private basicService: BasicService, public activatedRoute: ActivatedRoute,
        private lgspService: LgspService, public translate: TranslateService) {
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

    ngOnChanges(changes: SimpleChange) {
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    getList(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.getSector(sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listSector = result['data']
            }
            else {
                this.toast.error(result.message);
            }
        })
    }

    loadData(sortOrder: string, sortBy: string, searchKey: string) {
        try {
            // this.changeUrl();
            this.getList(sortBy, sortOrder, searchKey);

        } catch (error) {
            this.toast.error(error.statusText);
        }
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

    search($event) {
        this.page = 1
        this.searchKey = $event['search_string'];
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    getListFromLgsp(){
        this.lgspService.loginLgsp().subscribe(res => {
            this.lgspService.getListFromLgsp('WSDanhSachLinhVuc', res["access_token"]).subscribe(data => {
                var result = data["resultObject"]
                this.lgspList = JSON.parse(result) as LgspAdmstrProcedSectorModel[] 
            })
        })
    }

    async submit() {
        for (let lgsp of this.lgspList){
            let data = {
                'code': lgsp.MaLinhVuc,
                'name': lgsp.TenLinhVuc,
                'lgspId': lgsp.LinhVucID.toString(),
                'syncStatus': '1',
                'syncDate': formatDate(new Date(), 'dd/MM/yyyy HH:mm:ss', 'en-US')
            } as SectorModel
            if (this.listSector.length == 0){
                await this.service.create(data)
            }
            else {
                let exist = 0
                for (let sector of this.listSector){
                    if (sector.lgspId == lgsp.LinhVucID){
                        exist = 1;
                        if (!(sector.code == lgsp.MaLinhVuc && sector.name == lgsp.TenLinhVuc)){
                            await this.service.update(data, sector.id)
                        }
                        break
                    }
                    else {
                        exist = 0
                    }
                }
                
                if (exist == 0){
                    await this.service.create(data)
                }
            }
        }
        
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
        this.notifyModal.close();
    }

    notify(){
        let exist = 0
        for (let lgsp of this.lgspList){
            if (this.listSector.length == 0){
                this.createCount++
            }
            else {
                for (let sector of this.listSector){
                    if (sector.lgspId == lgsp.LinhVucID){
                        exist = 1;
                        if (!(sector.code == lgsp.MaLinhVuc && sector.name == lgsp.TenLinhVuc)){
                            this.updateCount++
                        }
                        break
                    }
                    else {
                        exist = 0
                    }
                }
                
                if (exist == 0){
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

        this.createCount = 0
        this.updateCount = 0
    }
}
