import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ExImServiceService } from '../../../shared/services/exim-service.service';
import { ExImServiceModel } from '../../../shared/models/exim-service.model';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { ExImServiceModule } from '../exim-service.module';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { AuthService } from '@app/core/services/auth/auth.service';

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
    isShow: boolean;
    showValue: string;
    parentId: string = ''
    parentCode: string = ''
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
        });
        this.checkUrl();
        if (!this.isCreatePage && this.eximServiceId) {
            this.loadData();
        }
        else {
            this.showValue = '1';
            this.isShow = true;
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
            this.service.getDetail(this.eximServiceId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.eximServiceDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.eximServiceDetail.id,
                        "code": this.eximServiceDetail.code,
                        "name": this.eximServiceDetail.name,
                        "parentText": this.eximServiceDetail.parent == null ? "" : (this.eximServiceDetail.parent.code + ": " + this.eximServiceDetail.parent.name),
                    });
                    this.parentId = this.eximServiceDetail.parent == null ? '' : this.eximServiceDetail.parentId
                    this.parentCode = this.eximServiceDetail.parent == null ? '' : this.eximServiceDetail.parentCode

                    this.showValue = this.eximServiceDetail.show
                    if (this.showValue == '0') {
                        this.isShow = false;
                    }
                    else {
                        this.isShow = true
                    }
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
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
        data.code = data.code.trim().replace(/ +/g, ' ');
        data.name = data.name.trim().replace(/ +/g, ' ');

        data.parentCode = this.parentCode == '' ? null : this.parentCode;
        data.parentId = this.parentId == '' ? null : this.parentId;
        data.show = this.showValue

        if (data.id.toString() === '') {
            // Tạo mới
            try {
                const reqObjectData = {
                    "code": data.code,
                    "name": data.name,
                    "parentCode": data.parentCode,
                    "parentId": data.parentId,
                    "show": data.show
                }

                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));

                        this.routerService.navigate(['/category/industry-and-trade/7'], {});
                    } else {
                        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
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

                        this.routerService.navigate(['/category/industry-and-trade/7'], {});
                    } else {
                        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                    }
                }, error => {
                    this.toast.error(error.statusText);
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
                show: jsonNode.show,
                syncDate: jsonNode.syncDate,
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
                                    const exim = listEximSvc[i];
                                    let treeNode = this.json2TreeNode(exim);
                                    let treeNodeItem = new TreeNodeItem(exim.id, exim.parentId, treeNode);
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
                            const exim = listEximSvc[i];
                            let treeNode = this.json2TreeNode(exim);
                            let treeNodeItem = new TreeNodeItem(exim.id, exim.parentId, treeNode);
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
                this.toast.error(error.statusText);
            })

        } catch (error) {
            this.toast.error(error.statusText);
        }
        this.loading = false;
    }

    onNodeSelect(event) {
        this.actionFormGroup.patchValue({
            "parentCode": event.node.data.code,
            "parentId": event.node.data.id,
            "parentText": event.node.data.code + ": " + event.node.data.name
        });
        this.parentId = event.node.data.id
        this.parentCode = event.node.data.code
        this.hideTree = true;
    }

    deleteNodeSelect() {
        this.actionFormGroup.patchValue({
            "parentCode": "",
            "parentId": "",
            "parentText": ""
        });
        this.parentId = ''
        this.parentCode = ''
        this.hideTree = true;
        this.selectedNode = null;
    }

    toggleShow() {
        this.isShow = !this.isShow;
        if (this.isShow == true) {
            this.showValue = '1';
        }
        else {
            this.showValue = '0';
        }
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
