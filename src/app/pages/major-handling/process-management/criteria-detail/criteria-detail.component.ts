import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { Basic } from '@app/core/lib/basic';
import { Location } from '@angular/common';
import { TreeNode } from 'primeng/api';
import { BPService } from '../../shared/services/bp.service';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-criteria-detail',
    templateUrl: './criteria-detail.component.html',
    styleUrls: ['./criteria-detail.component.scss']
})
export class CriteriaDetailComponent implements OnInit {

    procId: string = "";
    treeAppraisalDoc: TreeNode[] = []
    treeAppraisalActual: TreeNode[] = []
    isLoading: boolean = false
    // sort
    sortBy: string = "criteriaName"
    sortOrder: string = "asc"
    searchKey: string = ""
    // list item
    listAppraisalDoc: any[] = []
    listAppraisalActual: any[] = []
    listAdmstrProcedCriterias: any[] = []
    // history
    history: string[] = [];
    historyEvt: Subscription;
    // AppraisalType
    APPRAISE_DOC = 'APPRAISE_DOC'
    APPRAISE_ACTUAL = 'APPRAISE_ACTUAL'

    constructor(private activatedRoute: ActivatedRoute, public bpService: BPService, public treeService: TreeService,
        public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, public authService: AuthService, private location: Location
        , private routerService: Router) {
        this.activatedRoute.params.subscribe(params => {
            this.procId = params.id;
        })
        this.historyEvt = this.routerService.events.subscribe((event) => {
            if (event instanceof NavigationEnd) {
                this.history.push(event.urlAfterRedirects);
            }
        })
    }

    async ngOnInit(): Promise<void> {
        await this.loadAdmstrProcedCriterias(this.procId)
        this.treeAppraisalDoc = this.listToTree(this.listAdmstrProcedCriterias, this.APPRAISE_DOC)
        this.treeAppraisalActual = this.listToTree(this.listAdmstrProcedCriterias, this.APPRAISE_ACTUAL)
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

    async loadAdmstrProcedCriterias(procId: string) {
        try {
            await this.bpService.listAdmstrProcedCriterias(this.sortBy, this.sortOrder, this.searchKey, procId, "").toPromise().then(data => {
                let result = data as ApiReturnModel;
                if (result.code == 0) {
                    this.listAdmstrProcedCriterias = result.data;
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                else this.toast.error(error.statusText)
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    listToTree(listItem: any, typeCode: string) {
        this.isLoading = true;
        this.treeService.nodeArray = []
        this.treeService.treeNodes = []

        listItem = listItem.filter(s => s.criteria.appraisalType.code == typeCode)
        for (let i = 0; i < listItem.length; ++i) {
            // criteria
            const value = listItem[i].criteria;
            //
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
        this.isLoading = false;
        return this.treeService.treeNodes;
    }

    back() {
        if (this.history.length > 0) {
            this.location.back();
        } else {
            this.routerService.navigate(['major-handling/process-management'], { queryParams: {} });
        }
    }
}
