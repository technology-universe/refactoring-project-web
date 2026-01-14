import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { BaseEntModel } from '@app/shared/models/main.model';
import { ApproveStatusEnum } from '@app/shared/enums/approve-status.enum';
import { FieldsService } from '@app/core/services/fields/fields.service';
import { ApiReturnModel } from '@app/shared/models/global.model';

@Component({
  selector: 'approving-confirm-modal',
  templateUrl: './confirm-modal.component.html',
  styleUrls: ['./confirm-modal.component.scss'],
})
export class ConfirmModalComponent implements OnInit {
  //#region Binding

  @Output() onSubmit = new EventEmitter<any>();

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Forms

  //#endregion

  //#region Variables

  display: boolean = false;
  approveNote: string = '';
  approveStatusCode: ApproveStatusEnum;
  baseEnt: BaseEntModel;
  listApproveStatus: any[] = [];

  //#endregion

  //#region Constructor

  constructor(private _fieldsService: FieldsService) {}

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    this._loadApproveStatusList();
  }

  //#endregion

  //#region Events

  handleConfirm() {
    this.onSubmit.emit({
      linkDataIds: this.baseEnt ? [this.baseEnt.linkDataId] : undefined,
      status: this.listApproveStatus.find(
        (status) => status.code === this.approveStatusCode.toString()
      ),
      approveNote: this.approveNote,
    });
    this.close();
  }

  //#endregion

  //#region Remote

  private _loadApproveStatusList() {
    this._fieldsService
      .getStatusOfReportTemplate('DataApprovalStatus')
      .subscribe((rs) => {
        const result = rs as ApiReturnModel;
        this.listApproveStatus = result.code === 0 ? result.data : [];
      });
  }

  //#endregion

  //#region Operators

  open(baseEnt: BaseEntModel, approveStatusCode: ApproveStatusEnum) {
    this.display = true;
    this.baseEnt = baseEnt;
    this.approveStatusCode = approveStatusCode;
  }

  close() {
    this.display = false;
    this.baseEnt = null;
    this.approveNote = '';
    this.approveStatusCode = null;
  }

  //#endregion
}
