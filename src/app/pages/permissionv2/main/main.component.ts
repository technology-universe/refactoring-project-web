import { Component, OnInit } from '@angular/core';
import { GroupPermissionModel } from '../shared/models/permission.model';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
})
export class MainComponent implements OnInit {
  //group permission
  groupPermissionId: string;
  domainId: string;
  selectedProvince: any;
  selectedType: any;
  selectedTypeCode: number;
  selectedGroupPermission: GroupPermissionModel;

  constructor() {}

  ngOnInit(): void {}

  onSelectGroupPermission(groupPerm: GroupPermissionModel) {
    this.selectedGroupPermission = groupPerm;
    this.groupPermissionId = this.selectedGroupPermission.id;
  }

  onSelectProvince(selectedProvince: any) {
    this.selectedProvince = selectedProvince;
    this.domainId = selectedProvince?.id;
    this.onDeleteGroupPermission();
  }

  onSelectType(selectedType: any) {
    this.selectedType = selectedType;
    this.selectedTypeCode = selectedType?.code;
    this.onDeleteGroupPermission();
  }

  onDeleteGroupPermission() {
    this.selectedGroupPermission = null;
    this.groupPermissionId = '';
  }
}
