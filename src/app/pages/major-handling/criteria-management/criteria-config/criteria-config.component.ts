import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { TreeNode } from 'primeng/api';
import { TreeService } from '@app/core/services/tree/tree.service';
import { AdmstrProcedCriteriaModel, CriteriaModel } from '../../shared/models/bp.model';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { BPService } from '../../shared/services/bp.service';
import { Observable } from 'rxjs';

@Component({
    selector: 'app-criteria-config',
    templateUrl: './criteria-config.component.html',
    styleUrls: ['./criteria-config.component.scss']
})
export class CriteriaConfigComponent implements OnInit {
    // Các component con tạo bên trong thư mục criteria-config để dễ quản lý
    admstrProcedId: string
    admstrProcedName: string
    admstrProcedSectorId: string
    admstrProcedSectorName: string
    admstrProcedData: any

    treeCriterias: TreeNode[] = [];
    treeAdmstrProcedCriteria: TreeNode[] = [];
    listCriterias: CriteriaModel[] = [];
    listAdmstrProcedCriterias: AdmstrProcedCriteriaModel[] = [];
    isLoadingLeft: boolean
    isLoadingRight: boolean
    scrollHeight: string;

    selectedCriterias: any = []
    selectedAdmstrProcedCriterias: any = []

    // sort
    sortBy: string = "name";
    sortOrder: string = "asc";
    //search
    searchKey: string = ""

    current: Observable<any>;
    
    isChoosingAll: boolean = true;

    constructor(private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute,
        public toast: ToastrService, public basicService: BasicService, public translate: TranslateService,
        private treeService: TreeService, private bpService: BPService) {
        this.admstrProcedSectorId = localStorage.getItem('admstrProcedSectorId');
        this.admstrProcedSectorName = localStorage.getItem('admstrProcedSectorName');
        this.admstrProcedId = localStorage.getItem('admstrProcedId');
        this.admstrProcedName = localStorage.getItem('admstrProcedName');

        this.treeService = new TreeService();
        this.treeService.expandAll = true;
    }

    async ngOnInit(): Promise<void> {
        this.admstrProcedData = {
            admstrProcedId: this.admstrProcedId,
            admstrProcedName: this.admstrProcedName,
            admstrProcedSectorId: this.admstrProcedSectorId,
            admstrProcedSectorName: this.admstrProcedSectorName
        }
        await this.loadAdmstrProcedCriterias()
        await this.loadGeneralCriterias()
    }

    back() {
        localStorage.clear();
        this.routerService.navigate([`major-handling/criteria-management`], { queryParams: {} });
    }

    async loadGeneralCriterias() {
        try {
            this.isLoadingLeft = true;
            this.treeService.nodeArray = []
            this.treeService.treeNodes = []

            await this.bpService.listCriterias(this.sortBy, this.sortOrder, "", this.admstrProcedSectorId, "").toPromise().then(data => {
                let result = data as ApiReturnModel;
                if (result.code == 0) {
                    this.listCriterias = result.data;
                    // tiêu chi thẩm định
                    let listAdmstrProcedCriterias = this.listAdmstrProcedCriterias
                    for (let k = 0; k < listAdmstrProcedCriterias.length; k++) {
                        this.listCriterias = this.listCriterias.filter(s => s.id != listAdmstrProcedCriterias[k].criteria.id)
                    }

                    for (let i = 0; i < this.listCriterias.length; ++i) {
                        const value = this.listCriterias[i];
                        let treeNode = this.json2TreeNode(value, value.id);
                        if (!value.parent) {
                            var treeNodeItem = new TreeNodeItem(value.id, '', treeNode);
                        }
                        else {
                            var treeNodeItem = new TreeNodeItem(value.id, value.parent.id, treeNode);
                        }
                        this.treeService.nodeArray.push(treeNodeItem);
                    }
                    this.treeService.buildTree();
                    this.treeCriterias = this.treeService.treeNodes;
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
                this.isLoadingLeft = false;
            }, error => {
                if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                else this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
            this.isLoadingLeft = false;
        }
    }

    async loadAdmstrProcedCriterias() {
        try {
            this.isLoadingRight = true;
            this.treeService.nodeArray = []
            this.treeService.treeNodes = []
            await this.bpService.listAdmstrProcedCriterias('criteriaName', this.sortOrder, "", this.admstrProcedId, "").toPromise().then(data => {
                let result = data as ApiReturnModel;
                if (result.code == 0) {
                    this.listAdmstrProcedCriterias = result.data;
                    for (let i = 0; i < this.listAdmstrProcedCriterias.length; ++i) {
                        const value = this.listAdmstrProcedCriterias[i].criteria;
                        let treeNode = this.json2TreeNode(value, this.listAdmstrProcedCriterias[i].id);
                        if (!value.parent) {
                            var treeNodeItem = new TreeNodeItem(value.id, '', treeNode);
                        }
                        else {
                            var treeNodeItem = new TreeNodeItem(value.id, value.parent.id, treeNode);
                        }
                        this.treeService.nodeArray.push(treeNodeItem);
                    }
                    this.treeService.buildTree();
                    this.isChoosingAll = false;
                    this.treeAdmstrProcedCriteria = this.treeService.treeNodes;
                } else {
                    this.isChoosingAll = false;
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
                this.isLoadingRight = false;
            }, error => {
                if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                else this.toast.error(error.statusText);
            })
        } catch (error) {
            this.isChoosingAll = false;
            this.toast.error(error.statusText);
            this.isLoadingRight = false;
        }
    }

    json2TreeNode(jsonNode: any, id: string): TreeNode {
        if (!jsonNode.parent) {
            let newNode: TreeNode = {
                data: {
                    id: id,
                    name: jsonNode.name,
                    parentId: '',
                    appraisalType: jsonNode.appraisalType,
                    parent: jsonNode.parent
                }
            }
            return newNode;
        }
        else {
            let newNode: TreeNode = {
                data: {
                    id: id,
                    name: jsonNode.name,
                    parentId: jsonNode.parent.id,
                    appraisalType: jsonNode.appraisalType,
                    parent: jsonNode.parent
                }
            }
            return newNode;
        }
    }

    async toLeft() {
        if (this.selectedCriterias.length > 0) {
            for (let i = 0; i < this.selectedCriterias.length; i++) {
                let data = {
                    id: null,
                    admstrProced: {
                        id: this.admstrProcedId
                    },
                    criteria: {
                        id: this.selectedCriterias[i].data.id,
                    }
                } as AdmstrProcedCriteriaModel
                await this.create(data)
            }
            await this.loadAdmstrProcedCriterias()
            await this.loadGeneralCriterias()
        }
    }

    async toLeftAll() {
        if (this.treeCriterias.length > 0) {
            this.isChoosingAll = true;
            for (let i = 0; i < this.treeCriterias.length; i++) {
                if (!this.treeCriterias[i].children) {
                    let data = {
                        id: null,
                        admstrProced: {
                            id: this.admstrProcedId
                        },
                        criteria: {
                            id: this.treeCriterias[i].data.id,
                        }
                    } as AdmstrProcedCriteriaModel
                    await this.create(data)
                }
                else {
                    let parent = {
                        id: null,
                        admstrProced: {
                            id: this.admstrProcedId
                        },
                        criteria: {
                            id: this.treeCriterias[i].data.id,
                        }
                    } as AdmstrProcedCriteriaModel
                    await this.create(parent)

                    var children = this.treeCriterias[i].children
                    for (let j = 0; j < children.length; j++) {
                        let child = {
                            id: null,
                            admstrProced: {
                                id: this.admstrProcedId
                            },
                            criteria: {
                                id: children[j].data.id,
                            }
                        } as AdmstrProcedCriteriaModel
                        await this.create(child)
                    }
                }
            }
            await this.loadAdmstrProcedCriterias()
            await this.loadGeneralCriterias()
        }
    }

    async toRight() {
        if (this.selectedAdmstrProcedCriterias.length > 0){
            for (let i = 0; i < this.selectedAdmstrProcedCriterias.length; i++) {
                await this.delete(this.selectedAdmstrProcedCriterias[i].data.id);
            }
            await this.loadAdmstrProcedCriterias()
            await this.loadGeneralCriterias()
            this.selectedAdmstrProcedCriterias = []
        }
    }

    async toRightAll() {
        if (this.treeAdmstrProcedCriteria.length > 0) {
            this.isChoosingAll = true;
            for (let i = 0; i < this.treeAdmstrProcedCriteria.length; i++) {
                if (!this.treeAdmstrProcedCriteria[i].children) {
                    await this.delete(this.treeAdmstrProcedCriteria[i].data.id);
                }
                else {
                    await this.delete(this.treeAdmstrProcedCriteria[i].data.id);

                    var children = this.treeAdmstrProcedCriteria[i].children
                    for (let j = 0; j < children.length; j++) {
                        await this.delete(children[j].data.id);
                    }
                }
            }
            await this.loadAdmstrProcedCriterias()
            await this.loadGeneralCriterias()
        }
    }

    async create(data: AdmstrProcedCriteriaModel) {
        try {
            await this.bpService.createAdmstrProcedCriteria(data).toPromise().then(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    //this.toast.success(this.translate.instant("busi-proc-criteria-create-success"));
                } else if (result.code == 3) {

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

    async delete(id: string) {
        try {
            await this.bpService.deleteAdmstrProcedCriteria(id).toPromise().then(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {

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

    chooseNodeLeft(node) {
        if (node.parent == null) {
            // TODO
            let children = node.node.children
            if (!children) {}
            else {
                for (let i = 0; i < children.length; i++) {
                    this.selectedCriterias = this.selectedCriterias.filter(s => s.data.id != children[i].data.id)
                }
            }
        }
        else {
            this.selectedCriterias = this.selectedCriterias.filter(s => s.data.id != node.parent.data.id)
            this.selectedCriterias.push(node.parent);
        }
    }

    chooseNodeRight(node) {
        if (node.parent == null) {
            // TODO
        }
        else {
            this.selectedAdmstrProcedCriterias = this.selectedAdmstrProcedCriterias.filter(s => s.data.id != node.parent.data.id)
        }
    }
}