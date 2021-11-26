import { Component, OnInit, ViewChild } from '@angular/core';
import { AttachedFileTypeService } from '../../shared/services/attached-file-type.service';
import { AttachedFileTypeModel } from '../../shared/models/attached-file-type.model';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeService } from '@app/core/services/tree/tree.service';
import { TreeNodeItem } from '@app/core/services/tree/tree-node-item';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';

@Component({
    selector: 'app-attached-file-type',
    templateUrl: './attached-file-type.component.html',
    styleUrls: ['./attached-file-type.component.scss']
})
export class AttachedFileTypeComponent implements OnInit {
    searchKey: string = "";
    sortBy: string = 'code';
    sortOrder: string = 'asc';

    page: number = 1;
    pageSize: number = 10;

    listFiles: AttachedFileTypeModel[] = []
    constructor(public authService: AuthService, public attachedFileTypeService: AttachedFileTypeService, public toast: ToastrService,
        public translate: TranslateService,
        private treeService: TreeService, private userPermService: UserPermissionService) { }

    ngOnInit(): void {
        this.loadData()
    }

    isAdmin() {
        return this.userPermService.isAdmin()
    }

    // tạo TreeTable (PrimeNG)
    loadData() {
        try {
            this.attachedFileTypeService.getList(this.sortBy, this.sortOrder, this.searchKey).subscribe(async rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listFiles = result.data;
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

    search($event) {
        this.page = 1
        this.searchKey = $event['search_string'];
        this.loadData()
    }
}
