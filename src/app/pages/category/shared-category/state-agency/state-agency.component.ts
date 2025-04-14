import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { StateAgencyService } from '../../shared/services/state-agency.service';
import { StateAgencyModel } from '../../shared/models/state-agency';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TreeNode } from 'primeng/api';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { TranslateService } from '@ngx-translate/core';
import { LgspService } from '@app/pages/category/shared/services/lgsp.service';
import { LgspStateAgencyModel } from '../../shared/models/lgsp.model';
import { ConfirmSyncModalComponent } from '@app/reused/confirm-sync-modal/confirm-sync-modal.component';
import { formatDate } from '@angular/common';
import { environment } from '@env/environment';
@Component({
    selector: 'app-state-agency',
    templateUrl: './state-agency.component.html',
    styleUrls: ['./state-agency.component.scss']
})
export class StateAgencyComponent implements OnInit {
    @ViewChild(ConfirmSyncModalComponent) notifyModal;

    isHide: boolean
    isSearch: boolean = false;
    treeNodes: TreeNode[] = [];
    listStateAgency: StateAgencyModel[] = []
    lgspList: any[] = [];

    searchKey: string = "";
    sortBy: string = 'code';
    sortOrder: string = 'asc';

    trees: TreeNode[] = []
    page: number = 1;
    pageSize: number = 10;

    title: string;
    subTitle: string;
    modalType: string;
    environment = environment;
    stateAgency = "StateAgency"
    
    createCount: number = 0;
    updateCount: number = 0;
    createCheck: number
    updateCheck: number

    constructor(public authService: AuthService, private router: Router, private stateAgencyService: StateAgencyService,
        public toast: ToastrService, private treeService: TreeService,
        private userPermService: UserPermissionService, public translate: TranslateService, private lgspService: LgspService) { }

    ngOnInit(): void {
        this.loadTreeTable();
    }

    isAdmin() {
        return this.userPermService.isAdmin()
    }

    // json => tree
    json2TreeNode(jsonNode: any): TreeNode {
        let newNode: TreeNode = {
            leaf: jsonNode.childCount,
            data: {
                id: jsonNode.id,
                code: jsonNode.code,
                name: jsonNode.name,
                parentCode: jsonNode.parentCode,
                parentId: jsonNode.parentId,
                show: jsonNode.show,
                syncDate: jsonNode.syncDate,
            },
            children: []
        }
        return newNode;
    }

    // tạo TreeTable (PrimeNG)
    loadTreeTable() {
        this.listStateAgency = []
        this.stateAgencyService.getAllStateAgencies(this.sortBy, this.sortOrder, this.searchKey).subscribe(async rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listStateAgency = result.data;
                this.treeService.nodeArray = []
                this.treeService.treeNodes = []
                for (let i = 0; i < this.listStateAgency.length; i++) {
                    const stateAgency = this.listStateAgency[i];
                    let treeNode = this.json2TreeNode(stateAgency);
                    let treeNodeItem = new TreeNodeItem(stateAgency.id, stateAgency.parentId, treeNode);
                    this.treeService.nodeArray.push(treeNodeItem);
                }

                this.treeService.buildTree();
                // this.treeNodes = this.treeService.treeNodes;
                this.trees = this.treeService.treeNodes

                this.treeNodes = this.trees.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
                this.treeService.nodeArray = []

            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    onPageChange() {
        this.treeNodes = this.trees.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
    }

    search($event) {
        this.searchKey = $event['search_string'];
        
        this.loadTreeTable();
    }

    syncConfig() {
        this.getListFromLgspDVC()
    }

    getListFromLgspDVC() {
        this.lgspService.getLGSP_DVCQG('LayDanhMucCoQuan').subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code == 0) {
                var rs = JSON.parse(result.data.toString())
                this.lgspList = rs as LgspStateAgencyModel[];
                this.notify()

                this.notifyModal.open();   
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(this.translate.instant('category-sync-error'));
            }
        }, console.error)

        // setTimeout(() => {
        //     if (this.lgspList.length == 0) {
        //         sub.unsubscribe()
        //         this.toast.error(this.translate.instant('category-sync-error'));
        //     }
        // }, 30000);
    }

    notify() {
        let exist = 0
        this.notifyModal.listItem = []
        for (let lgsp of this.lgspList) {
            if (this.listStateAgency.length == 0) {
                this.createCount++
                lgsp.PhanLoai = "Tạo mới"
                this.notifyModal.listItem = this.lgspList
            }
            else {
                for (let sector of this.listStateAgency) {
                    if (sector.code == lgsp?.MADONVI) {
                        exist = 1;
                        if (!(sector.code == lgsp?.MADONVI && sector.name == lgsp?.TENDONVI)) {
                            this.updateCount++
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
                    lgsp.PhanLoai = "Tạo mới"
                    this.notifyModal.listItem.push(lgsp)
                }
            }
        }
        this.notifyModal.listItem.sort((a: any, b: any) => (a.PhanLoai < b.PhanLoai ? -1 : 1))
        this.notifyModal.listItem = this.notifyModal.listItem.map(item => ({
            'Mã đơn vị': item?.MADONVI,
            'Tên đơn vị': item?.TENDONVI,
            'Cấp đơn vị': item?.CAPDONVI,
            'Loại đơn vị': item?.LOAIDONVI,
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
                'code': lgsp.MADONVI.toString(),
                'name': lgsp.TENDONVI.toString(),
                'syncStatus': '1',
                'syncDate': formatDate(new Date(), 'yyyy/MM/dd HH:mm:ss', 'en-US')
            } as StateAgencyModel
            if (this.listStateAgency.length == 0) {
                await this.stateAgencyService.create(data).then(rs => {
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
                for (let sector of this.listStateAgency) {
                    if (sector.lgspId == lgsp.MADONVI) {
                        exist = 1;
                        if (!(sector.code == lgsp.MADONVI && sector.name == lgsp.TENDONVI)) {
                            await this.stateAgencyService.update(data, sector.id).then(rs => {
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
                    await this.stateAgencyService.create(data).then(rs => {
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
            if (updateMes == 0 && this.updateCount > 0) {
                this.toast.success(this.translate.instant("category-admstrproced-sector-update-success"));
            }
            else {
                this.toast.error(this.translate.instant("category-admstrproced-sector-update-failed"))
            }
        }

        this.loadTreeTable();
        this.notifyModal.isLoading = false;
        this.notifyModal.close();
    }
}
