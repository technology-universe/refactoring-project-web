import { Component, OnInit } from '@angular/core';
import { UserService } from '../../shared/services/user.service';
import { UserModel } from '../../shared/models/user.model';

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

  constructor(public userService: UserService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    this.allUsers = this.userService.getAllUsers();
  }

  detail(id: number){

  }

  create(){

  }

  edit(id: number){

  }

  delete(id: number){

  }
}
