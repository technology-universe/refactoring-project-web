import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { GroupPermissionModel } from '@app/shared/models/user-permission.model';

@Component({
  selector: 'filter-modal',
  templateUrl: './filter-modal.component.html',
  styleUrls: ['./filter-modal.component.scss'],
})
export class FilterModalComponent implements OnInit {
  //#region Input, Output

  @ViewChild('multiUploadFileModal') modalLicense: any;
  @Output() onSubmit = new EventEmitter<any>();
  @Input() size: string = 'md';

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  modalReference: NgbModalRef;
  closeResult: string;

  listPermissionGroup: GroupPermissionModel[] = [];
  selectedPermissionGroup: GroupPermissionModel;

  modalTitle: string;
  subTitle: string;
  inputValue: string = '';

  //#endregion

  //#region Constructor

  constructor(private _modalService: NgbModal) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.selectedPermissionGroup = {
      id: '',
      code: '',
      name: '--- Chọn nhóm quyền ---',
    } as GroupPermissionModel;
  }

  //#endregion

  //#region Event

  handleSubmit() {
    this.onSubmit.emit(this.selectedPermissionGroup);
    this.close();
  }

  handleSelectPermissionGroup($event) {
    this.selectedPermissionGroup = $event.data as GroupPermissionModel;
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  open(modalTitle, title = '', subTitle = '', data = null) {
    this.listPermissionGroup = data;
    this.modalTitle = modalTitle;
    this.subTitle = subTitle;
    this.modalReference = this._modalService.open(this.modalLicense, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  close() {
    this.modalReference.close();
  }

  isDisabled() {
    return !this.selectedPermissionGroup?.code;
  }

  //#endregion
}
