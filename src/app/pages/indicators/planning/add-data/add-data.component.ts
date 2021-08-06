import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';

import { Tree, TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';
import { TimeModel } from '../../shared/models/time.model';
import { TimeService } from '../../shared/services/time.service';
import { ValueTargetModel } from '../../shared/models/value-target.model';
import { ValueTargetSelModel } from '../../shared/models/value-target-sel.model';
import { ValueTargetService } from '../../shared/services/value-target.service';


@Component({
    selector: 'app-create',
    templateUrl: './add-data.component.html',
    styleUrls: ['./add-data.component.scss']
})
export class AddDataComponent implements OnInit {

    planId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    planDetail: PlanModel;

    loading: boolean;
    treeNodes: TreeNode[] = [];
    trees: TreeNode[] = []
    page: number = 1;
    pageSize: number = 10;

    times: TimeModel[] = [];

    constructor(public service: PlanService, public toast: ToastrService
        , private valueTargetService: ValueTargetService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService
        , public timeService: TimeService) {
        this.activatedRoute.params.subscribe(params => {
            this.planId = params.id;
        })
        this.routerService.events.subscribe((val) => {
            if (val instanceof NavigationEnd) {
                this.activeUrl = val.url;
                if (this.activeUrl.includes("/create")) this.isCreatePage = true;
                else this.isCreatePage = false;
            }
        })

        this.loadTime();
    }

    ngOnInit(): void {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            name: new FormControl('', [Validators.required])
        });
        this.checkUrl();
        if (!this.isCreatePage && this.planId) {
            this.loadData();

            this.loadNodes();
        }
    }

    get id() {
        return this.actionFormGroup.get('id');
    }

    get code() {
        return this.actionFormGroup.get('code');
    }

    get name() {
        return this.actionFormGroup.get('name');
    }

    get show() {
        return this.actionFormGroup.get('show');
    }

    get actionFormGroupComtrol() {
        return this.actionFormGroup.controls;
    }

    checkUrl() {
        this.activeUrl = this.routerService.url;
        if (this.activeUrl.includes("/create")) this.isCreatePage = true;
        else this.isCreatePage = false;
    }

    loadData() {
        try {
            this.service.getDetail(this.planId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.planDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.planDetail.id,
                        "name": this.planDetail.name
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

    loadTime(){
        try {
            this.timeService.getList().subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.times = result.data;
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


    // DropDown Tree
    json2TreeNode(jsonNode: any): TreeNode {
        let newNode: TreeNode = {
            key: jsonNode.id,
            label: jsonNode.name,

            leaf: jsonNode.childCount == 0,
            data: {
                id: jsonNode.id,
                name: jsonNode.name,
                description: jsonNode.description,
            }
        }
        return newNode;
    }

    loadNodes() {
        this.loading = true;

        try {
            this.valueTargetService.getTargetList(this.planId, '0').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let treeNodes: TreeNode[] = [];
                    let valueTargetSelModels: ValueTargetSelModel[] = result.data;

                    for (let valueTargetSelModel of valueTargetSelModels) {
                        treeNodes.push(this.json2TreeNode(valueTargetSelModel));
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

    loadNodes_test() {
        let newNode1: TreeNode = {
            leaf: false,
            data: {
                id: 1,
                name: 'Tổng mức bán lẻ hàng hóa và doanh thu dịch vụ',
                description: '',
            }
        }
        newNode1.children = []

        let newNode2: TreeNode = {
            leaf: true,
            data: {
                id: 2,
                name: 'Bán lẻ hàng hóa',
                description: '',
            }
        }
        newNode1.children.push(newNode2);

        let newNode3: TreeNode = {
            leaf: true,
            data: {
                id: 3,
                name: 'Lưu trú, ăn uống',
                description: '',
            }
        }
        newNode1.children.push(newNode3);

        let newNode4: TreeNode = {
            leaf: true,
            data: {
                id: 4,
                name: 'Du lịch',
                description: '',
            }
        }
        newNode1.children.push(newNode4);

        let newNode5: TreeNode = {
            leaf: true,
            data: {
                id: 5,
                name: 'Dịch vụ khác',
                description: '',
            }
        }
        newNode1.children.push(newNode5);

        newNode1.expanded = true;
        this.treeNodes.push(newNode1);

    }

    back() {
        this.routerService.navigate(['indicators/planning/'], { queryParams: {} });
    }

    submit() {

    }


    delete(id: string) {

    }
    edit(id: string) { }


    onNodeExpand(event) {

    }

    onPageChange() {

    }


}
