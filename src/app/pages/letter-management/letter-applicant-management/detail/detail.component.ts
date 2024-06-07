import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { Basic } from '@app/core/lib/basic';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
    @ViewChild('actionLinkTableMngModal') modal: any;

    @Input() centerPage: boolean;
    @Input() size: string = ModalSize.LG;

    //#endregion

    //#region Constant

    //#endregion

    //#region Variable

    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
    closeResult: string;
    modalReference: NgbModalRef;

    showingData: any;
    objFields: any[] = [];

    //#endregion

    //#region Constructor

    constructor(private _modalService: NgbModal) {}

    //#endregion

    //#region Lifecycle Hook

    ngOnInit(): void {
      if (!this.centerPage) this.centerPage = false;
    }

    //#endregion

    //#region Event

    handleClose($event) {
      this.close();
    }

    //#endregion

    //#region Data

    //#endregion

    //#region Method

    open(objFields, actionData: any) {
      this.objFields = objFields;
      this.showingData = actionData;
      this.openModal();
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

    openModal() {
      this.modalReference = this._modalService.open(this.modal, {
        ariaLabelledBy: 'modal-basic-title',
        centered: this.centerPage,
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

    close() {
      this.modalReference.close();
    }

    // filterObjFields() {
    //     return Basic.filterObjFields(this.objFields, ObjectFieldShowType.View);
    //   }

    filterObjFields() {
        const desiredFields = ['Fullname', 'Address', 'Organization', 'Phonenumber', 'CitizenCardId'];
        return Basic.filterObjFields(this.objFields, desiredFields);
      }

    //#endregion
  }
