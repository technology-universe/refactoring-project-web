import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ProductSectorService } from '../../../shared/services/product-sector.service';
import { ProductSectorModel } from '../../../shared/models/product-sector';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';

@Component({
    selector: 'app-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

    loading: boolean;
    treeNodes: TreeNode[] = [];

    listProductSector: ProductSectorModel[] = [];
    //pagination
    page: number = 1;
    pageSize: number = 10;
    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    constructor(public productSectorService: ProductSectorService, public toast: ToastrService, private routerService: Router, public translate: TranslateService) { }

    ngOnInit(): void {
        this.loadData();
    }

    loadData() {
        try {
            this.productSectorService.get_list().subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listProductSector = result.data;

                    this.loadNodes();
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

    loadNodes(){
        const result : TreeNode[] =  [];

        for (let prod of this.listProductSector) {
            if(prod.parentCode === undefined || prod.parentCode == ""){
                const newNode : TreeNode = {
                    leaf: false,
                    data: {
                        code: prod.code,
                        name: prod.name,
                        parentCode: prod.parentCode
                    }
                }

                result.push(newNode);
            }
        }

        this.treeNodes = result;
    }

    onNodeExpand(event) {
        this.loading = true;
        const node = event.node;
        node.children = [];

        for (let prod of this.listProductSector) {
            if(prod.parentCode === node.data.code){
                const newNode : TreeNode = {
                    leaf: false,
                    data: {
                        code: prod.code,
                        name: prod.name,
                        parentCode: prod.parentCode
                    }
                }
                node.children.push(newNode);
            }
        }
        
        this.treeNodes = [...this.treeNodes];
        this.loading = false;
    }

    create() {
        this.routerService.navigate(['category/industry-and-trade/1/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.routerService.navigate(['category/industry-and-trade/1/update', id], { queryParams: {} });
    }

    delete(id: string) {

    }

    submit($event) {

    }

}
