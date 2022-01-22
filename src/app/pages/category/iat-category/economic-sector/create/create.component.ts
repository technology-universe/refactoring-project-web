import { Component, OnInit, ViewChild } from '@angular/core';
import { EconomicSectorService } from '../../../shared/services/economic-sector.service';
import { EconomicSectorModel } from '../../../shared/models/economic-sector.model';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { AuthService } from '@app/core/services/auth/auth.service';
import * as events from 'events';
import { event } from 'jquery';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.scss'],
    host: {
        '(document:click)': 'onClick($event)',
    }
})
export class CreateComponent implements OnInit {
    @ViewChild("dropdown") dropdown
    @ViewChild("inputTree") inputTree
    @ViewChild("toggleItem") toggleItem
    economicId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    economicDetail: EconomicSectorModel;

    // PrimeNG TreeTable trong combobox
    hideTree: boolean;
    loading: boolean;
    treeNodes: TreeNode[] = [];
    selectedNode: TreeNode;
    parentId: string = ''
    parentCode: string = ''
    constructor(public authService: AuthService, public service: EconomicSectorService, public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService, private treeService: TreeService) {
        this.activatedRoute.params.subscribe(params => {
            this.economicId = params.id;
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

    async ngOnInit(): Promise<void> {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            code: new FormControl('', [Validators.required]),
            name: new FormControl('', [Validators.required]),
            parentText: new FormControl(''),
        });
        this.checkUrl();
        if (!this.isCreatePage && this.economicId) {
            this.loadData();
        }
        this.loadTreeTable();
    }

    get id() {
        return this.actionFormGroup.get('id');
    }

    get code() {
        return this.actionFormGroup.get('name');
    }

    get name() {
        return this.actionFormGroup.get('name');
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

    loadData() {
        try {
            this.service.getDetail(this.economicId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.economicDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.economicDetail.id,
                        "code": this.economicDetail.code,
                        "name": this.economicDetail.name,
                        "parentText": this.economicDetail.parent == null ? "" : (this.economicDetail.parent.code + ": " + this.economicDetail.parent.name),
                    });
                    this.parentId = this.economicDetail.parent == null ? '' : this.economicDetail.parentId
                    this.parentCode = this.economicDetail.parent == null ? '' : this.economicDetail.parentCode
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

    back() {
        this.routerService.navigate(['category/industry-and-trade/1'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as EconomicSectorModel;
        data.code = data.code.trim().replace(/ +/g, ' ');
        data.name = data.name.trim().replace(/ +/g, ' ');

        data.parentCode = this.parentCode == '' ? null : this.parentCode;
        data.parentId = this.parentId == '' ? null : this.parentId;

        if (data.id.toString() === '') {
            // Tạo mới
            try {
                const reqObjectData = {
                    "code": data.code,
                    "name": data.name,
                    "parentCode": data.parentCode,
                    "parentId": data.parentId,
                }

                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));

                        this.routerService.navigate(['/category/industry-and-trade/1'], {});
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
        } else {
            // Cập nhật
            try {
                this.service.update(data).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("update-success"));

                        this.routerService.navigate(['/category/industry-and-trade/1'], {});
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
                syncDate: jsonNode.syncDate,
            },
            children: []
        }
        return newNode;
    }

    // tạo TreeTable (PrimeNG)
    loadTreeTable() {
        this.loading = true;
        let listEco = []

        try {
            this.service.getListShow(this.service.userId, 'code', 'asc', '').subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    listEco = result.data;
                    listEco = listEco.filter(s => s.id != this.economicId)
                    //
                    if (this.economicId) {
                        this.service.getChildren(this.economicId, 'code', 'asc', '').subscribe(rs => {
                            let result = rs as ApiReturnModel;
                            if (result.code == 0) {
                                let listChildren = result.data

                                listChildren.forEach(child => {
                                    listEco = listEco.filter(s => s.code != child.code)
                                })

                                this.treeService.nodeArray = []
                                this.treeService.treeNodes = []
                                for (let i = 0; i < listEco.length; i++) {
                                    const economic = listEco[i];
                                    let treeNode = this.json2TreeNode(economic);
                                    let treeNodeItem = new TreeNodeItem(economic.id, economic.parentId, treeNode);
                                    this.treeService.nodeArray.push(treeNodeItem);
                                }

                                this.treeService.buildTree();
                                this.treeNodes = this.treeService.treeNodes
                                this.treeService.nodeArray = []
                            } else {
                                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                            }
                        }, error => {
                            if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
                            else this.toast.error(error.statusText);
                        })
                    }
                    else {
                        this.treeService.nodeArray = []
                        this.treeService.treeNodes = []
                        for (let i = 0; i < listEco.length; i++) {
                            const economic = listEco[i];
                            let treeNode = this.json2TreeNode(economic);
                            let treeNodeItem = new TreeNodeItem(economic.id, economic.parentId, treeNode);
                            this.treeService.nodeArray.push(treeNodeItem);
                        }

                        this.treeService.buildTree();
                        this.treeNodes = this.treeService.treeNodes
                        this.treeService.nodeArray = []
                    }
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
        this.loading = false;
    }

    onNodeSelect(event) {
        console.log(1)
        this.actionFormGroup.patchValue({
            "parentText": event.node.data.code + ": " + event.node.data.name
        });
        this.parentId = event.node.data.id
        this.parentCode = event.node.data.code
        this.hideTree = true;
    }

    deleteNodeSelect() {
        this.actionFormGroup.patchValue({
            "parentText": this.translate.instant('category-economic-sector-parent-select')
        });
        this.parentId = ''
        this.parentCode = ''
        this.hideTree = true;
        this.selectedNode = null;
    }

    onClick(event) {
        if (!this.dropdown.nativeElement.contains(event.target) 
                && this.inputTree.nativeElement != event.target
                && event.target.className != "pi pi-fw pi-chevron-down"
                && event.target.className != "pi pi-fw pi-chevron-right") {
            this.hideTree = true;
        }
    }
}
