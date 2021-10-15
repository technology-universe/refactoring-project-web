import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AttachedFileTypeModel } from '@app/pages/category/shared/models/attached-file-type.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'attached-file-modal',
    templateUrl: './attached-file-modal.component.html',
    styleUrls: ['./attached-file-modal.component.scss']
})
export class AttachedFileModalComponent implements OnInit {

    @Output() onClick = new EventEmitter<object>();
    @Input() title: string;
    @Input() content: string;
    @Input() centerPage: boolean;
    @Input() size: string;
    @Input() listItem: any

    @ViewChild('confirmModal') modal: any;

    closeResult: string;
    modalReference: NgbModalRef;
    confirmData: any;

    constructor(private modalService: NgbModal) { }

    ngOnInit(): void {
        if (!this.centerPage) this.centerPage = false;
        if (!this.size) this.size = 'md'; //size: sm, md, lg
    }

    clickLink() {
        let returnData = {
            data: this.confirmData,
        }
        this.onClick.emit(returnData);
    }

    open(data) {
        this.modalReference = this.modalService.open(this.modal, {
            ariaLabelledBy: 'modal-basic-title',
            centered: this.centerPage,
            size: this.size
        });
        this.modalReference.result.then((result) => {
            this.closeResult = `Closed with: ${result}`;
        }, (reason) => {
            this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        });
        this.confirmData = data;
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
}
