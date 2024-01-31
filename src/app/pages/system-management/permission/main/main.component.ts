import { Component, OnInit } from '@angular/core';
import {
  _PermissionModel,
  GroupPermissionModel,
} from '../../shared/models/permission.model';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
})
export class MainComponent implements OnInit {
  //group permission
  groupPermissionId: string;
  selectedGroupPermission: GroupPermissionModel;

  constructor() {}

  ngOnInit(): void {}

  onSelectGroupPermission(groupPerm: GroupPermissionModel) {
    this.selectedGroupPermission = groupPerm;
    this.groupPermissionId = this.selectedGroupPermission.id;
  }

  onDeleteGroupPermission() {
    this.selectedGroupPermission = null;
    this.groupPermissionId = '';
  }
}
