import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { EnterpriseReportTemplateModel } from "../../shared/models/bp.model";

@Component({
  selector: "app-report-table",
  templateUrl: "./report-table.component.html",
  styleUrls: ["./report-table.component.scss"],
})
export class ReportTableComponent implements OnInit {
  tableData: EnterpriseReportTemplateModel[] = [];

  @Input() dataField: [];
  @Input() dataSource: EnterpriseReportTemplateModel[] = [];
  @Input() menuRoute: string = "";
  @Output() onDesign = new EventEmitter<object>();
  @Output() onLoad = new EventEmitter<object>();
  @Output() onEdit = new EventEmitter<object>();
  @Output() onShow = new EventEmitter<object>();
  @Output() onPublic = new EventEmitter<object>();

  constructor() { }

  ngOnInit(): void {
    this.tableData = this.dataSource;
  }

  designForm() {
    this.onDesign.emit({
      name: "designForm",
    });
  }

  loadForm() {
    this.onLoad.emit({
      name: "loadForm",
    });
  }

  editForm() {
    this.onEdit.emit({
      name: "editForm",
    });
  }

  showToggle() {
    this.onShow.emit({
      name: "showToggle",
    });
  }

  publicForm() {
    this.onPublic.emit({
      name: "publicForm",
    });
  }
}
