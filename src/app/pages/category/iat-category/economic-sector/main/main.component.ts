import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { EconomicSectorService } from '../../../shared/services/economic-sector.service';
import { EconomicSectorModel } from '../../../shared/models/economic-sector.model';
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

    listEconomic: EconomicSectorModel[] = [];
    //pagination
    page: number = 1;
    pageSize: number = 10;
    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    constructor(public economicSectorService: EconomicSectorService, public toast: ToastrService, private routerService: Router, public translate: TranslateService) { }

    ngOnInit(): void {
        this.loadData();
    }

    loadData() {
        try {
            this.economicSectorService.get_list().subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listEconomic = result.data;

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

        for (let ecom of this.listEconomic) {
            if(ecom.parentCode === undefined || ecom.parentCode == ""){
                const newNode : TreeNode = {
                    leaf: false,
                    data: {
                        code: ecom.code,
                        name: ecom.name,
                        parentCode: ecom.parentCode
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
        
        try {
            node.children = [];

            this.economicSectorService.getByParentCode(node.data.code).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let ecoms : EconomicSectorModel[] = result.data;
                    
                    for (let ecom of ecoms) {
                        if(ecom.parentCode === node.data.code){
                            const newNode : TreeNode = {
                                leaf: false,
                                data: {
                                    code: ecom.code,
                                    name: ecom.name,
                                    parentCode: ecom.parentCode
                                }
                            }
                            node.children.push(newNode);
                        }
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

        this.loading = false;
    }

    create() {
        this.routerService.navigate(['category/industry-and-trade/1/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.routerService.navigate(['category/industry-and-trade/1/update', id], { queryParams: {} });
    }

    delete(id: string) {
        this.title = "category-economic-confirmdelete_title";
        this.subTitle = "category-economic-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        try {
            this.economicSectorService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("delete-success"));
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }

        this.deleteModal.close()
        window.location.reload()
    }

}
