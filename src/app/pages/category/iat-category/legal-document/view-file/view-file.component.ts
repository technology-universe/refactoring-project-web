import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { appendTokenToUrl } from '@app/core/utils/token.util';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-view-file',
    templateUrl: './view-file.component.html',
    styleUrls: ['./view-file.component.scss']
})
export class ViewFileComponent implements OnInit {

    @Output() onClick = new EventEmitter<object>();
    @Input() size: string;
    @Input() srcUrl: any;

    @ViewChild('viewSample') modal: any;
    closeResult: string;
    modalReference: NgbModalRef;

    title: string = "";
    content: any;
    
    isCreateModal: boolean = true;
    actionType: string;

    permissionObjId: string;
    isLoading: boolean = true;
    constructor(public toast: ToastrService, public translate: TranslateService, public authService: AuthService,
        private modalService: NgbModal) {
        if (!this.size) this.size = 'lg'; //size: sm, md, lg
        if (!this.actionType) this.actionType = 'create';
    }

    ngOnInit(): void {}


    clickLink() {
        this.onClick.emit();
        this.modalReference.close();
    }

    open(name) {
        this.title = name;
        this.modalReference = this.modalService.open(this.modal, {
            ariaLabelledBy: 'modal-basic-title',
            centered: false,
            size: this.size
        });

        this.modalReference.result.then((result) => {
            this.closeResult = `Closed with: ${result}`;
        }, (reason) => {
            this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        });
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

    contentLoaded() {
        this.isLoading = false;
    }

    appendTokenToUrl = appendTokenToUrl;
}
