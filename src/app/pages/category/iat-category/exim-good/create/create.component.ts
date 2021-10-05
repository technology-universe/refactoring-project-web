import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ExImGoodService } from '../../../shared/services/exim-good.service';
import { ExImGoodModel } from '../../../shared/models/exim-good.model';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

    eximGoodId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    eximGoodDetail: ExImGoodModel;

    // PrimeNG TreeTable trong combobox
    hideTree: boolean;
    loading: boolean;
    treeNodes: TreeNode[] = [];
    selectedNode: TreeNode;
    isShow: boolean;
    showValue: string;

    parentId: string
    parentCode: string
    constructor(public service: ExImGoodService, public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService) {
        this.activatedRoute.params.subscribe(params => {
            this.eximGoodId = params.id;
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
            type: new FormControl('', [Validators.required]),
            unit: new FormControl(''),
            parentText: new FormControl(''),
        });
        this.checkUrl();
        if (!this.isCreatePage && this.eximGoodId) {
            this.loadData();
        }
        else {
            this.showValue = '1';
            this.isShow = true;
        }
        this.loadNodes();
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

    get unit() {
        return this.actionFormGroup.get('unit');
    }

    get type() {
        return this.actionFormGroup.get('type');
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
            this.service.getDetail(this.eximGoodId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.eximGoodDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.eximGoodDetail.id,
                        "code": this.eximGoodDetail.code,
                        "name": this.eximGoodDetail.name,
                        "type": this.eximGoodDetail.type,
                        "unit": this.eximGoodDetail.unit == null ? "" : this.eximGoodDetail.unit,
                        "parentText": this.eximGoodDetail.parent == null ? "" : (this.eximGoodDetail.parent.code + ": " + this.eximGoodDetail.parent.name),
                    });
                    this.parentId = this.eximGoodDetail.parent == null ? '' : this.eximGoodDetail.parentId
                    this.parentCode = this.eximGoodDetail.parent == null ? '' : this.eximGoodDetail.parentCode

                    this.showValue = this.eximGoodDetail.show
                    if (this.showValue == '0') {
                        this.isShow = false;
                    }
                    else {
                        this.isShow = true
                    }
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
        this.routerService.navigate(['category/industry-and-trade/3'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as ExImGoodModel;
        data.code = data.code.trim().replace(/ +/g, ' ');
        data.name = data.name.trim().replace(/ +/g, ' ');

        data.parentCode = data.parentCode == '' ? null : this.parentCode;
        data.parentId = data.parentId == '' ? null : this.parentId;
        data.show = this.showValue

        if (data.id.toString() === '') {
            // Tạo mới
            try {
                const reqObjectData = {
                    "code": data.code,
                    "name": data.name,
                    "type": data.type,
                    "unit": data.unit,
                    "parentCode": data.parentCode,
                    "parentId": data.parentId,
                    "show": data.show
                }

                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("create-success"));

                        this.routerService.navigate(['/category/industry-and-trade/3'], {});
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

                        this.routerService.navigate(['/category/industry-and-trade/3'], {});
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


    // DropDown Tree
    json2TreeNode(jsonNode: any): TreeNode {
        let newNode: TreeNode = {
            leaf: false,
            data: {
                id: jsonNode.id,
                code: jsonNode.code,
                name: jsonNode.name,
                type: jsonNode.type,
                unit: jsonNode.unit
            }
        }
        return newNode;
    }

    loadNodes() {
        this.loading = true;

        try {
            this.service.getByParentCode("0").subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let treeNodes: TreeNode[] = [];
                    let exImGoods: ExImGoodModel[] = result.data;

                    for (let exImGood of exImGoods) {
                        treeNodes.push(this.json2TreeNode(exImGood));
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
            this.service.getByParentCode(node.data.code).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    node.children = [];
                    let exImGoods: ExImGoodModel[] = result.data;

                    for (let exImGood of exImGoods) {
                        node.children.push(this.json2TreeNode(exImGood));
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
            "parentCode": event.node.data.code,
            "parentId": event.node.data.id,
            "parentText": event.node.data.code + ": " + event.node.data.name
        });
        this.parentId = event.node.data.id
        this.parentCode = event.node.data.code
        this.hideTree = true;
    }

    onNodeUnselect(event) {
        this.deleteNodeSelect();
    }

    deleteNodeSelect() {
        this.actionFormGroup.patchValue({
            "parentCode": "",
            "parentId": "",
            "parentText": ""
        });
        this.parentCode = ''
        this.parentId = ''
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
}
