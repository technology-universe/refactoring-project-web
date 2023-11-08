import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { ObjClassV2Model } from '@app/shared/models/main.model';

@Component({
  selector: 'obj-class-selection',
  templateUrl: './obj-class-selection.component.html',
  styleUrls: ['./obj-class-selection.component.scss'],
})
export class ObjClassSelectionComponent implements OnInit {
  @Input() groupObjClassId: string;

  @Input()
  set listObjClass(value: ObjClassV2Model[]) {
    this._listObjClassSource =
      value?.filter(
        (element) =>
          !element.objClassGroupId || element.objClassGroupId === 'other'
      ) ?? [];
    this._listObjClassTarget =
      value?.filter(
        (element) =>
          element.objClassGroupId &&
          element.objClassGroupId === this.groupObjClassId
      ) ?? [];
  }
  get listObjClass(): ObjClassV2Model[] {
    return this._listObjClassSource ?? [];
  }

  @Input()
  set listObjClassSource(value: ObjClassV2Model[]) {
    this._listObjClassSource = value;
  }
  get listObjClassSource(): ObjClassV2Model[] {
    return this._listObjClassSource ?? [];
  }

  set listObjClassTarget(value: ObjClassV2Model[]) {
    this._listObjClassTarget = value;
  }
  get listObjClassTarget(): ObjClassV2Model[] {
    return this._listObjClassTarget ?? [];
  }

  @Output() onMoveToTarget = new EventEmitter<any>();
  @Output() onMoveToSource = new EventEmitter<any>();
  @Output() onMoveAllToTarget = new EventEmitter<any>();
  @Output() onMoveAllToSource = new EventEmitter<any>();

  private _listObjClassSource: ObjClassV2Model[];
  private _listObjClassTarget: ObjClassV2Model[];

  ngOnInit() {}

  handleMoveToTarget($event) {
    this.onMoveToTarget.emit({
      source: this.listObjClassSource,
      target: this.listObjClassTarget,
    });
  }

  handleMoveToSource($event) {
    this.onMoveToSource.emit({
      source: this.listObjClassSource,
      target: this.listObjClassTarget,
    });
  }

  handleMoveAllToTarget($event) {
    this.onMoveAllToTarget.emit({
      source: this.listObjClassSource,
      target: this.listObjClassTarget,
    });
  }

  handleMoveAllToSource($event) {
    this.onMoveAllToSource.emit({
      source: this.listObjClassSource,
      target: this.listObjClassTarget,
    });
  }
}
