import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
@Component({
    selector: 'confirm-sync-modal',
    templateUrl: './confirm-sync-modal.component.html',
    styleUrls: ['./confirm-sync-modal.component.scss']
})
export class ConfirmSyncModalComponent implements OnInit {
    @Output() onClick = new EventEmitter<object>();
    @Input() title: string;
    @Input() content: string;
    @Input() centerPage: boolean;
    @Input() size: string;
    @Input() listItem: any[];
    @ViewChild('confirmModal') modal: any;
    
    headers: string[] = []

    closeResult: string;
    modalReference: NgbModalRef;
    confirmData: any;
    // hide table
    isHide: boolean = true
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
        this.isHide = true;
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

        // load dynamic header
        if (this.listItem.length > 0){
            this.headers = Object.keys(this.listItem[0])
        }
        else {
            this.headers = []
        }
        //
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
        this.isHide = true
        this.listItem = []
        this.headers = []
        this.modalReference.close();
    }

    expandTable() {
        this.isHide = !this.isHide
    }
}
