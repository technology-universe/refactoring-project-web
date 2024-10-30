import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { CacheAll } from '@app/core/lib/cache';
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@app/core/lib/encode';
import { formatDate } from '@angular/common';
import { Assign } from '@app/pages/promotion-management/shared/models/document.model';
import { ModalSize } from '@app/shared/enums/modal-size.enum';

@Component({
  selector: 'app-modal-assign',
  templateUrl: './modal-assign-v2.component.html',
  styleUrls: ['./modal-assign-v2.component.scss'],
})
export class PromotionProgramModalAssignV2Component implements OnInit {
  //#region Input, Output

  @ViewChild('ModalAssign') modal: any;

  @Input() size: ModalSize;

  @Output() onClick = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  title: string = '';

  assignDocs: any[] = [];
  assigner: string;
  assignedAt: string;
  assigneeId: string = '';
  assignedNote: string = '';
  listAssignee: any[] = [];
  nextProcStepLinkId: string;

  closeResult: string;
  modalReference: NgbModalRef;

  //#endregion

  //#region Constructor

  constructor(private modalService: NgbModal) {
    if (!this.size) this.size = ModalSize.MD;
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.getUsername();
  }

  //#endregion

  //#region Event

  handleAssign($event) {
    let data: Assign = {
      assignDocs: this.assignDocs,
      assigneeId: this.assigneeId,
      assignedAt: this.assignedAt,
      assignedNote: this.assignedNote,
    };
    this.onClick.emit(data);
  }

  handleChangeAssignee(event) {
    this.assigneeId = event.id;
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  open(name, assignDocs, item, assignees) {
    this.assignDocs = assignDocs;
    this.title = name;
    this.nextProcStepLinkId = item.id;
    this.assignedNote = '';
    this.listAssignee = assignees;

    this.modalReference = this.modalService.open(this.modal, {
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
    this.modalReference?.close();
  }

  getUsername() {
    const json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      const userDetail = JSON.parse(
        Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL))
      );

      this.assigner = userDetail.lastName + ' ' + userDetail.firstName;
      this.assignedAt = formatDate(new Date(), 'YYYY-MM-dd HH:mm:ss', 'en');
    }
  }

  //#endregion
}
