import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { StageModel } from '../shared/models/stage.model';
import { StageService } from '@app/pages/zoning-management-ol/shared/services/stage.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';


@Component({
    selector: 'app-stage',
    templateUrl: './stage.component.html',
    styleUrls: ['./stage.component.scss']
})
export class StageComponent implements OnInit {
    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

    listStage: StageModel[] = [];

    page: number = 1;
    pageSize: number = 10;

    searchKey: string = "";
    sortBy: string = 'code';
    sortOrder: string = 'desc';

    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    constructor(private router: Router, private stageService: StageService, public toast: ToastrService,
        private routerService: Router, public translate: TranslateService, public activatedRoute: ActivatedRoute) {
    }

    ngOnInit(): void {
        this.searchData()
    }

    searchData() {
        this.stageService.getList(this.sortBy, this.sortOrder, this.searchKey).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listStage = result.data
            } else {
                this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    search($event) {
        this.page = 1
        this.searchKey = $event['search_string']
        this.searchData();
    }

    create() {
        this.routerService.navigate(['zoning-management/stage/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.routerService.navigate(['zoning-management/stage/update', id], { queryParams: {} });
    }

    delete(id: string) {
        this.title = "zoning-management-stage-confirmdelete_title";
        this.subTitle = "zoning-management-stage-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        try {
            this.stageService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("delete-success"));
                    this.searchData()
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.message);
            })
        } catch (error) {
            this.toast.error(error.message);
        }

        this.deleteModal.close()
    }
}
