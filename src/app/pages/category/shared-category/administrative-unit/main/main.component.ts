import { Component, OnInit, ViewChild, } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { AuthService } from '@core/services/auth/auth.service';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { BasicService } from '@app/core/services/basic/basic.service';
import { AdministrativeUnitService } from '@app/pages/category/shared/services/administrative-unit.service';
import { Validator } from '@core/lib/validator';
import { Basic } from '@app/core/lib/basic';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { Level1Component } from '../level1/level1.component';
import { Level2Component } from '../level2/level2.component';
import { Level3Component } from '../level3/level3.component';

@Component({
    selector: 'app-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
    data:any;
    type:string;
    active: string;
    @ViewChild('tabset') tabset;
    //pagination
    page: number = 1;
    pageSize: number = 10;

    // CRUD
    title: string;
    subTitle: string;
    modalType: string;
    content: string;
    @ViewChild(CreateComponent) actionModal: CreateComponent;
    @ViewChild(DetailComponent) detailModal: DetailComponent;
    @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;

    // level 1,2,3
    @ViewChild(Level1Component) level1;
    @ViewChild(Level2Component) level2;
    @ViewChild(Level3Component) level3;
    //Emit Event when action done
    isReload: boolean = false;
    
    constructor(
        private location: Location,
        public authService: AuthService, 
        public toast: ToastrService, 
        public translate: TranslateService, 
        public basicService: BasicService,
        private adminService:AdministrativeUnitService,
         public activatedRoute: ActivatedRoute) {
        this.activatedRoute.params.subscribe(params => {
            this.active = params.id;
        })
    }
    ngOnInit(): void {
    }

    ngAfterViewInit(): void {
        if (!this.active) this.active = "province";
        // this.location.replaceState("category-dynamic/shared/1/" + this.active);
        this.location.replaceState("category/shared/1/" + this.active);
        this.tabset.select(this.active);
    }

    changeTab($event) {
        this.active = $event.nextId;
        // this.location.replaceState("category-dynamic/shared/1/" + this.active);
        this.location.replaceState("category/shared/1/" + this.active);
        // change create,update,delete mode
        
    }
    action($event){
        this.type = $event.type;
        this.data = $event.data;
        this.actionForActive($event);
    }
    actionForActive($event){
        let provinceCode = $event.provinceCode ? $event.provinceCode : '';
        let provinceId = $event.provinceId ? $event.provinceId : '';
        let districtCode = $event.districtCode ? $event.districtCode : '';

        switch(this.type){
            case 'create':
            case 'update':
                this.actionModal.open(this.data, provinceId, this.type, this.active)
                break;
            case 'detail':
                this.detailModal.open(this.data, this.active)
                break;
            case 'delete':
                if(this.active == 'province'){
                    this.title = 'category-province-delete-title';
                    this.content = 'category-province-delete-content'
                }
                if(this.active == 'district'){
                    this.title = 'category-district-delete-title';
                    this.content = 'category-district-delete-content'
                }
                if(this.active == 'ward'){
                    this.title = 'category-ward-delete-title';
                    this.content = 'category-ward-delete-content'
                }
                this.modalType = 'delete';
                this.deleteModal.open(this.data);
            default:
                break;
        }
    }
    onActionSuccess(level:string){
       switch(level){
        case 'level1':
          this.level1.reload();
          break;
        case 'level2':
          this.level2.reload();
          break;
        case 'level3':
          this.level3.reload();
          break;
       }
    }

    submitDelete($event){
        this.deleteModal.close();
        switch(this.active){
            case 'province':
                this.adminService.deleteProvince($event.id).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                      this.onActionSuccess('level1');
                      this.toast.success(this.translate.instant('category-province-delete-success'));
                    } else {
                      if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                    }
                  }, error => {
                    this.toast.error(error.message);
                  })
                break;
            case 'district':
                this.adminService.deleteDistrict($event.id).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                      this.onActionSuccess('level2');
                      this.toast.success(this.translate.instant('category-district-delete-success'));
                    } else {
                      if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                    }
                  }, error => {
                    this.toast.error(error.message);
                  })
                break;
            case 'ward':
                this.adminService.deleteWard($event.id).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                      this.onActionSuccess('level3');
                      this.toast.success(this.translate.instant('category-ward-delete-success'));
                    } else {
                      if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                    }
                  }, error => {
                    this.toast.error(error.message);
                  })
                break;
            default:
                break;
        }
      }
}
