import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { HideCategoryService } from '@app/pages/category/shared/services/hide-show.service';
import { InsFieldService } from '../../../shared/services/ins-field.service';
import { InsFieldModel } from '../../../shared/models/ins-field.model';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
    selector: 'app-hide',
    templateUrl: './hide.component.html',
    styleUrls: ['./hide.component.scss']
})
export class HideComponent implements OnInit {

    listInsField: InsFieldModel[] = [];

    page: number = 1;
    pageSize: number = 10;

    searchKey: string = "";
    sortBy: string = '';
    sortOrder: string = '';

    selectedNodes: any = []
    listSelected: any = []
    listTouchNode = [];
    constructor(public authService: AuthService, private router: Router,private insFieldService: InsFieldService,
        public toast: ToastrService, private routerService: Router, public translate: TranslateService,
        private hideCateSvc: HideCategoryService) { }

    ngOnInit(): void {
        this.loadData();
    }

    loadData() {
        this.insFieldService.search('code', 'asc', '').subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listInsField = result.data;
                this.loadCheckbox()
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    loadCheckbox() {
        this.selectedNodes = this.listInsField.filter(item =>{
            return item.show == 0;
        });
        this.listSelected = this.selectedNodes;
    }

    back() {
        this.routerService.navigate(['category/industry-and-trade/26'], { queryParams: {} });
    }

    hide() {
        if(this.listSelected == this.selectedNodes){
            this.back();
        }else{
            if(this.listSelected.length > 0){
                let ListField = []
                this.listSelected.forEach((node: { id: any; })=>{
                    ListField.push(node.id)
                });
                let data = {
                    ListField: ListField,
                    show: 1
                }
                this.insFieldService.updateStatus(data).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        if(this.selectedNodes.length == 0){
                            this.toast.success(this.translate.instant("hide-success"));
                            this.back();
                        }else{
                            let ListField = []
                            this.selectedNodes.forEach((node: { id: any; })=>{
                                ListField.push(node.id)
                            });
                            let data = {
                                ListField: ListField,
                                show: 0
                            }
                            this.insFieldService.updateStatus(data).subscribe(rs=>{
                                let result = rs as ApiReturnModel;
                                if (result.code == 0) {
                                    this.toast.success(this.translate.instant("hide-success"));
                                    this.back()
                                }
                                else {
                                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                                }
                          
                            })
                        }
                    }
                    else {
                        if (!this.authService.checkInvalidResponse(result))
                            this.toast.error(result.message);
                    }
                })
            }else{
                if(this.selectedNodes.length > 0){
                    let ListField = []
                    this.selectedNodes.forEach((node: { id: any; })=>{
                        ListField.push(node.id)
                    });
                    let data = {
                        ListField: ListField,
                        show: 0
                    }
                    this.insFieldService.updateStatus(data).subscribe(rs=>{
                        let result = rs as ApiReturnModel;
                        if (result.code == 0) {
                            this.toast.success(this.translate.instant("hide-success"));
                            this.back()
                        }
                        else {
                            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                        }
                  
                    })
                }else{
                    this.back();
                }
            }
           
           
           
        }
       
    }

}
