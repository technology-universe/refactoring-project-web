import { Component, OnInit, ViewChild } from '@angular/core';
import { UserService } from '../../shared/services/user.service';
import { UserModel } from '../../shared/models/user.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  userId: number;
  userDetail: UserModel;
  //show/hide pass
  isShowPassword: boolean = false;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  constructor(public userService: UserService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute) { 
      this.activatedRoute.params.subscribe(params => {
        this.userId = parseInt(params.id) 
      })
  }

  ngOnInit(): void {
    this.loadData()
  }

  loadData(){
    this.userDetail = this.userService.getUserDetail(this.userId);
    console.log(this.userDetail);
  }

  edit(){
    this.routerService.navigate(['system-management/user/update', this.userId], {queryParams: {}});
  }

  delete(){
    this.title = "user-confirmdelete_title";
    this.subTitle = "user-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(this.userId);
  }

  back(){
    this.routerService.navigate(['system-management/user'], {queryParams: {}});
  }

  submit($event){
    console.log($event)
  }

  togglePassword(){
    this.isShowPassword = !this.isShowPassword;
  }

  maskPassword(password: string){
    return Basic.maskPassword(password);
  }

}
