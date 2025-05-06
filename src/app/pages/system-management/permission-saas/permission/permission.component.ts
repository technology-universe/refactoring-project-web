import { Component, Input, OnInit, ViewEncapsulation } from '@angular/core';
import {
  GroupPermissionModel,
  _PermissionModel,
} from '../../shared/models/permission.model';

@Component({
  selector: 'obj-class-permission',
  templateUrl: './permission.component.html',
  styleUrls: ['./permission.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class PermissionComponent implements OnInit {
  @Input() groupPermissionId: string;
  @Input() selectedGroupPermission: GroupPermissionModel;

  constructor() {}

  ngOnInit(): void {}
}
