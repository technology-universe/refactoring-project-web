import { Component, OnInit, ViewChild } from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { BaseEntModel } from '@app/shared/models/main.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
    selector: 'app-extended-form',
    templateUrl: './extended-form.component.html',
    styleUrls: ['./extended-form.component.scss']
})
export class ExtendedFormComponent implements OnInit {
    @ViewChild("fileInfoScanChild") _uploadFileScan: FileUploadModalComponent;
    @ViewChild("fileInfoPdfChild") _uploadFilePdf: FileUploadModalComponent;
  
    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    constructor(
        public basicService: BasicService,
    ) { }
    baseEntData: BaseEntModel = new BaseEntModel;


    ngOnInit(): void {
    }

    setData(data) {
        this.baseEntData = data;
    }

    back() {
        this.basicService.backToPreviousPage(`report-form/provision`);
    }

    openUploadFileScan() {
        let modalTitle = "Tải tập tin scan";
        let title = "";
        let subTitle = "";
        this._uploadFileScan.open(modalTitle, title, subTitle);
    }

    openUploadFilePdf() {
        let modalTitle = "Tải tập tin pdf";
        let title = "";
        let subTitle = "";
        this._uploadFilePdf.open(modalTitle, title, subTitle);
    }

}
