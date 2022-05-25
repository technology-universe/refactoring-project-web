import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { EnterpriseReportTemplateModel } from "../../shared/models/bp.model";

@Component({
    selector: "app-report-table",
    templateUrl: "./report-table.component.html",
    styleUrls: ["./report-table.component.scss"],
})
export class ReportTableComponent implements OnInit {
    tableData: EnterpriseReportTemplateModel[] = [];
    // Delete Modal
    // public title: string;
    // public subTitle: string;
    // public modalType: string;
    // @ViewChild(ConfirmModalComponent) deleteModal;



    @Input() dataField: any[] = [];
    @Input() dataSource: EnterpriseReportTemplateModel[] = [];
    @Input() menuRoute: string = "";
    @Output() onDesign = new EventEmitter<object>();
    @Output() onLoad = new EventEmitter<object>();
    @Output() onEdit = new EventEmitter<object>();
    @Output() onShow = new EventEmitter<object>();
    @Output() onPublic = new EventEmitter<object>();
    @Output() onDelete = new EventEmitter<object>();
    @Output() onView = new EventEmitter<object>();
    @Output() onStop = new EventEmitter<object>();
    @Output() onProvide = new EventEmitter<object>();






    constructor() { }

    ngOnInit(): void {
        this.tableData = this.dataSource;
    }

    designForm($event) {
        this.onDesign.emit($event);
    }

    loadForm($event) {
        this.onLoad.emit($event);
    }

    editForm($event) {
        this.onEdit.emit($event);
    }

    deleteForm($event) {
        this.onDelete.emit($event);
    }

    showToggle($event) {
        this.onShow.emit($event);
    }

    convertKey(item) {
        let code = item.code[0].toLowerCase() + item.code.substring(1);
        return code;
    }

    publicForm($event) {
        this.onPublic.emit($event);
    }


    stopForm($event) {
      this.onStop.emit($event);
    }

    viewForm($event) {
        this.onView.emit($event);
    }

    provideForm($event)
    {
        this.onProvide.emit($event);
    }
}
