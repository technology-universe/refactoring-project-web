import { Component, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';

import { Tree, TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';

import { TargetModel } from '../../shared/models/target.model';
import { TargetService } from '../../shared/services/target.service';
import { UnitModel } from '../../../category/shared/models/unit.model';
import { UnitService } from '../../../category/shared/services/unit.service';

@Component({
    selector: 'app-target-create',
    templateUrl: './target-create.component.html',
    styleUrls: ['./target-create.component.scss']
})
export class TargetCreateComponent implements OnInit {

    targetId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    targetDetail: TargetModel;

    loading: boolean;
    treeNodes: TreeNode[] = [];
    trees: TreeNode[] = [];
    hideTree: boolean;
    selectedNode: TreeNode;
    targets: TargetModel[] = [];

    page: number = 1;
    pageSize: number = 10;

    units: UnitModel[] = [];

    constructor(public service: TargetService
        , private unitService: UnitService

        , public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService) {
        this.activatedRoute.params.subscribe(params => {
            this.targetId = params.id;
        })
        this.routerService.events.subscribe((val) => {
            if (val instanceof NavigationEnd) {
                this.activeUrl = val.url;
                if (this.activeUrl.includes("/create")) this.isCreatePage = true;
                else this.isCreatePage = false;
            }
        })

        this.hideTree = true;
    }

    ngOnInit(): void {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            name: new FormControl('', [Validators.required]),
            description: new FormControl(''),
            unitId: new FormControl('', [Validators.required]),
            show: new FormControl('1', [Validators.required]),
            parentId: new FormControl(''),
            parentText: new FormControl('')
        });
        this.checkUrl();
        if (!this.isCreatePage && this.targetId) {
            this.loadData();
        }
        this.loadUnit();
        this.loadNodes();
    }

    get id() {
        return this.actionFormGroup.get('id');
    }

    get name() {
        return this.actionFormGroup.get('name');
    }

    get description() {
        return this.actionFormGroup.get('description');
    }

    get unitId() {
        return this.actionFormGroup.get('unitId');
    }

    get show() {
        return this.actionFormGroup.get('show');
    }

    get parentId() {
        return this.actionFormGroup.get('parentId');
    }

    get parentText() {
        return this.actionFormGroup.get('parentText');
    }

    get actionFormGroupComtrol() {
        return this.actionFormGroup.controls;
    }

    checkUrl() {
        this.activeUrl = this.routerService.url;
        if (this.activeUrl.includes("/create")) this.isCreatePage = true;
        else this.isCreatePage = false;
    }

    loadUnit() {
        try {
            this.unitService.getList().subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.units = result.data;
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    loadData() {
        try {
            this.service.getDetail(this.targetId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.targetDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.targetDetail.id,
                        "name": this.targetDetail.name,
                        "description": this.targetDetail.description,
                        "valueUnitId": this.targetDetail.valueUnitId,
                        "parentId": this.targetDetail.parentId,
                        "parentText": this.targetDetail.parent == null ? "" : this.targetDetail.parent.name,
                        "show": this.targetDetail.show
                    });

                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    back() {
        this.routerService.navigate(['indicators/target/'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as TargetModel;

        data.parentId = data.parentId == '' ? null : data.parentId;

        if (data.id.toString() === '') {
            // Tạo mới
            try {
                const reqObjectData = { 
                    "name": data.name,
                    "description": data.description,
                    "valueUnitId": data.valueUnitId,
                    "parentId": data.parentId,
                    "show": data.show
                }

                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));

                        this.routerService.navigate(['/indicators/target'], {});
                    } else {
                        this.toast.error(result.message);
                    }
                }, error => {
                    this.toast.error(error.statusText);
                })
            } catch (error) {
                this.toast.error(error.statusText);
            }
        } else {
            // Cập nhật
            try {
                this.service.update(data).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("update-success"));

                        this.routerService.navigate(['/indicators/target'], {});
                    } else {
                        this.toast.error(result.message);
                    }
                }, error => {
                    this.toast.error(error.statusText);
                })
            } catch (error) {
                this.toast.error(error.statusText);
            }
        }
    }




    json2TreeNode(jsonNode: any): TreeNode {
        let newNode: TreeNode = {
            leaf: jsonNode.childCount == 0,
            data: {
                id: jsonNode.id,
                name: jsonNode.name,
                description: '',
            }
        }
        return newNode;
    }

    loadNodes() {
        this.loading = true;

        try {
            this.service.search("", "", "" , "", "").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let treeNodes: TreeNode[] = [];
                    let targets: TargetModel[] = result.data;

                    for (let target of targets) {
                        treeNodes.push(this.json2TreeNode(target));
                    }

                    this.treeNodes = treeNodes;
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })

        } catch (error) {
            this.toast.error(error.statusText);
        }
        this.loading = false;
    }

    onNodeExpand(event) {
        const node = event.node;

        try {
            this.service.search("", "", "", node.data.id, "").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    node.children = [];
                    let targets: TargetModel[] = result.data;

                    for (let target of targets) {
                        node.children.push(this.json2TreeNode(target));
                    }

                    this.treeNodes = [...this.treeNodes];
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })

        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    onNodeSelect(event) {
        this.actionFormGroup.patchValue({
            "parentId": event.node.data.id,
            "parentText": event.node.data.name
        });
        this.hideTree = true;
    }

    onNodeUnselect(event) {
        this.deleteNodeSelect();
    }

    deleteNodeSelect() {
        this.actionFormGroup.patchValue({
            "parentId": "",
            "parentText": ""
        });
        this.hideTree = true;
        this.selectedNode = null;
    }

}
