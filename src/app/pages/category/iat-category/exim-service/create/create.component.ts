import { Component, OnInit, ViewChild } from '@angular/core';
import { ExImServiceService } from '../../../shared/services/exim-service.service';
import { ExImServiceModel } from '../../../shared/models/exim-service.model';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Basic } from '@app/core/lib/basic';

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
    eximServiceId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    eximServiceDetail: ExImServiceModel;

    // PrimeNG TreeTable trong combobox
    hideTree: boolean;
    loading: boolean;
    treeNodes: TreeNode[] = [];
    selectedNode: TreeNode;
    parentId: string = ''
    listTypes: any[] = []
    objClass: string = 'ExportImportService'

    constructor(public authService: AuthService, public service: ExImServiceService, public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService, private treeService: TreeService) {
        this.activatedRoute.params.subscribe(params => {
            this.eximServiceId = params.id;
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
            code: new FormControl('', [Validators.required]),
            name: new FormControl('', [Validators.required]),
            parentText: new FormControl(''),
            type: new FormControl('', [Validators.required])
        });
        this.getTypes()
        this.checkUrl();
        if (!this.isCreatePage && this.eximServiceId) {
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

    get type() {
        return this.actionFormGroup.get('type');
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
            this.service.getDetail(this.eximServiceId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.eximServiceDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.eximServiceDetail.id,
                        "code": this.eximServiceDetail.code,
                        "name": this.eximServiceDetail.name,
                        "parentText": this.eximServiceDetail.parent == null ? "" : (this.eximServiceDetail.parent.code + ": " + this.eximServiceDetail.parent.name),
                        "type": this.eximServiceDetail.type ? this.eximServiceDetail.type.code : ''
                    });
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
        this.routerService.navigate(['category/industry-and-trade/7'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as ExImServiceModel;

        if (data.id.toString() === '') {
            // Tạo mới
            try {
                let reqObjectData = {
                    "code": Basic.trimAndRemoveDoubleSpace(data.code),
                    "name": Basic.trimAndRemoveDoubleSpace(data.name),
                    "type": {
                        code: data.type ? data.type : null
                    },
                    "parent": {
                        id: this.parentId == '' ? null : this.parentId
                    }
                }

                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));
                        this.back()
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
                let reqObjectData = {
                    "id": data.id,
                    "code": Basic.trimAndRemoveDoubleSpace(data.code),
                    "name": Basic.trimAndRemoveDoubleSpace(data.name),
                    "type": {
                        code: data.type ? data.type : null
                    },
                    "parent": {
                        id: this.parentId == '' ? null : this.parentId
                    }
                }
                this.service.update(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("update-success"));

                        this.back()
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
                parent: jsonNode.parent,
                type: jsonNode.type,
            },
            children: []
        }
        return newNode;
    }

    // tạo TreeTable (PrimeNG)
    loadTreeTable() {
        this.loading = true;
        let listEximSvc = []
        try {
            this.service.getListShow(this.service.userId, 'code', 'asc', '').subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    listEximSvc = result.data;
                    listEximSvc = listEximSvc.filter(s => s.id != this.eximServiceId)

                    if (this.eximServiceId) {
                        this.service.getChildren(this.eximServiceId, 'code', 'asc', '').subscribe(rs => {
                            let result = rs as ApiReturnModel;
                            if (result.code == 0) {
                                let listChildren = result.data

                                listChildren.forEach(child => {
                                    listEximSvc = listEximSvc.filter(s => s.code != child.code)
                                })

                                this.treeService.nodeArray = []
                                this.treeService.treeNodes = []
                                for (let i = 0; i < listEximSvc.length; i++) {
                                    const item = listEximSvc[i];
                                    let treeNode = this.json2TreeNode(item);
                                    let treeNodeItem
                                    if (!item.parent) {
                                        treeNodeItem = new TreeNodeItem(item.id, null, treeNode);
                                    }
                                    else {
                                        treeNodeItem = new TreeNodeItem(item.id, item.parent.id, treeNode);
                                    }
                                    this.treeService.nodeArray.push(treeNodeItem);
                                }

                                this.treeService.buildTree();
                                this.treeNodes = this.treeService.treeNodes
                                this.treeService.nodeArray = []
                            } else {
                                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                            }
                        }, error => {
                            this.toast.error(error.statusText);
                        })
                    }
                    else {
                        this.treeService.nodeArray = []
                        this.treeService.treeNodes = []
                        for (let i = 0; i < listEximSvc.length; i++) {
                            const item = listEximSvc[i];
                            let treeNode = this.json2TreeNode(item);
                            let treeNodeItem
                            if (!item.parent) {
                                treeNodeItem = new TreeNodeItem(item.id, null, treeNode);
                            }
                            else {
                                treeNodeItem = new TreeNodeItem(item.id, item.parent.id, treeNode);
                            }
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
        this.actionFormGroup.patchValue({
            "parentText": event.node.data.code + ": " + event.node.data.name
        });
        this.parentId = event.node.data.id
        this.hideTree = true;
    }

    deleteNodeSelect() {
        this.actionFormGroup.patchValue({
            "parentText": this.translate.instant('category-exim-service-parent-select')
        });
        this.parentId = ''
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

    getTypes() {
        try {
            this.service.objTypeByObjClass(this.objClass).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listTypes = result.data;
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
