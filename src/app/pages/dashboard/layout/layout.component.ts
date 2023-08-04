import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ComponentModelType } from '@app/shared/enums/component-type.enum';
import { ComponentModel } from '@app/shared/models/component.model';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
})
export class LayoutComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) deleteModal;

  @Input() isConfiguration: boolean;
  @Input() set dashboardId(value: string) {
    this._dashboardId = value;
    this._loadData();
  }
  get dashboardId(): string {
    return this._dashboardId;
  }

  @Output() onEdit = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _dashboardId: string = '';

  numLgLevel = 3;
  numMdLevel = 4;
  numSmLevel = 6;
  numLevel = 12;
  data: ComponentModel[] = [];

  // Delete Modal
  public title: string;
  public subTitle: string;
  public modalType: string;

  //#endregion

  //#region Constructor

  constructor(private _pubSubService: PubSubService) {
    this._pubSubService.onReloadListComponentSubjectEvent.subscribe((data) => {
      this.data = data;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadData();
  }

  //#endregion

  //#region Event

  handleEdit($event) {
    const component = $event;
    this.onEdit.emit(component);
  }

  handleDelete($event) {
    const component = $event;
    this.title = 'extended-management-delete-title';
    this.subTitle = 'extended-management-delete-confirm';
    this.modalType = 'delete';
    this.deleteModal.open(component);
  }

  handleSubmitDelete($event) {
    this.deleteModal.close();
    const component = $event;
    this._pubSubService.onDeleteComponent(component);
    // this.extMgntService.deleteData(this.layerCode, this.layerSubCode, event).subscribe(rs => {
    //   let result = rs as ApiReturnModel;
    //   if (result.code == 0) {
    //     this.toast.success(this.translate.instant('mail-delete_success'));
    //     this.getListData(this.layerCode, this.layerSubCode, this.searchKey, "");
    //   } else {
    //     if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //   }
    // }, error => {
    //   this.toast.error(error.message);
    // })
  }

  //#endregion

  //#region Data

  private _loadData() {
    const listComponent = this._pubSubService.getListComponentByDashboardId(
      this.dashboardId
    );
    this.data = this._pubSubService.sortListComponent(listComponent);
  }

  //#endregion

  //#region Method

  calcWidthSize(type, size) {
    return type * size > 12 ? 12 : type * size;
  }

  calcHeightSize(type, size) {
    return type * size;
  }

  //#endregion
}
