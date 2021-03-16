import { Component, OnInit, ViewChild } from '@angular/core';
import { UserService } from '../../shared/services/user.service';
import { UserModel } from '../../shared/models/user.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  allUsers: UserModel[];
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  constructor(public userService: UserService, private routerService: Router) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    this.allUsers = this.userService.getAllUsers();
  }

  detail(id: number){
    this.routerService.navigate(['system-management/user/detail'], {queryParams: {id: id}});
  }

  create(){
    this.routerService.navigate(['system-management/user/create'], {queryParams: {}});
  }

  edit(id: number){
    this.routerService.navigate(['system-management/user/update'], {queryParams: {id: id}});
  }

  delete(id: number){
    this.title = "user-confirmdelete_title";
    this.subTitle = "user-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event){
    console.log($event)
  }
}
