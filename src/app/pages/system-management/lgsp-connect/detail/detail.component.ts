import { Component, OnInit, ViewChild } from '@angular/core';
import { UserService } from '../../shared/services/user.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@core/services/basic/basic.service';
import { LgspService } from '../../shared/services/lgsp.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { AdministrativeUnitService } from '../../../category/shared/services/administrative-unit.service'
import { ProvinceModel } from '@app/pages/category/shared/models/administrative-unit.model';

@Component({
  selector: 'app-detail-lgsp',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  lgspId: string;
  lgspDetail: any;
  title: string;
  subTitle: string;
  modalType: string;
  province: ProvinceModel;

  @ViewChild(ConfirmModalComponent) deleteModal;
  
  constructor(public authService: AuthService,  private lgspService: LgspService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute, public basicService: BasicService, private adminService:AdministrativeUnitService) { 
      this.activatedRoute.params.subscribe(params => {
        this.lgspId = params.id;
      })
  }

  ngOnInit(): void {
    this.loadData();
    this.getProvince();
  }

  loadData(){
    this.lgspService.getLGSPById(this.lgspId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.lgspDetail = result.data;
        let proCode = result.data.provinceCode;
        this.adminService.getProvince('code','asc', '').subscribe(data => {
          let resultPro = data as ApiReturnModel
          if (resultPro.code === 0) {
              resultPro['data'].forEach(pro => {
                if(pro.code == proCode) {
                  this.province = pro;
                  return;
                }
              });     
          }
          else {
              if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
      }, error => {
          this.toast.error(error.message);
      })
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getProvince(){
    
  }

  back(){
    this.basicService.backToPreviousPage('system-management/lgsp');
  }

  formatDate(date: string){
    return Basic.formatDate(date);
  }
  
  checkAvatarUrl(str: string){
    if (str) return true;
    else return false;
  }

  edit(){
    this.routerService.navigate(['system-management/lgsp/update', this.lgspId], {queryParams: {}});
  }

  delete(){
    this.title = "lgsp-confirmdelete_title";
    this.subTitle = "lgsp-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(this.lgspId);
  }

  submit($event){
    if ($event.type === "delete"){
      this.deleteModal.close();
      this._deleteUser($event.id);
    } 
  }

  _deleteUser(id: string){
    this.lgspService.deleteLGSP(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant('lgsp-delete-success'));
        this.routerService.navigate(['system-management/lgsp'], {queryParams: {}});
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
}

