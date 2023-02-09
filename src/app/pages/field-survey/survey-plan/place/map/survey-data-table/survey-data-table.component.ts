import { Component, EventEmitter, Input, OnInit, Output, ViewEncapsulation } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { LayerFieldsModel } from "@app/shared/models/layerlist.model";
import { ObjClassModel } from "@app/shared/models/main.model";
import { TranslateService } from "@ngx-translate/core";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";

@Component({
  selector: "survey-data-table",
  templateUrl: "./survey-data-table.component.html",
  styleUrls: ["./survey-data-table.component.scss", "../selection-widget/selection-widget.component.scss"],
  encapsulation: ViewEncapsulation.None
})
export class SurveyDataTableComponent implements OnInit {
  @Output() onClickRow = new EventEmitter<object>();
  @Output() onSubmitSearch = new EventEmitter<object>();
  @Input() showingResults: any[] = [];
  @Input() searchId: string = "selectionWidgetSearchId";
  @Input() isSearching: boolean = false;
  @Input() selectedLayer: ObjClassModel = new ObjClassModel();
  @Input() selectedLayerFields: LayerFieldsModel[] = [];
  @Input() allResults: number = 0;
  @Input() searchKey: string = "";

  // Search Attributes
  selectboxTitle: string = "search-widget-selectbox_title";

  scrollbarBody: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  constructor(
    public translate: TranslateService,
    private activatedRoute: ActivatedRoute
  ) {
    this.activatedRoute.params.subscribe((params) => {
      // this.surveyId = params.id;
    });
  }

  ngOnInit(): void {

  }

  originalOrder() {
    return 0;
  }

  rowClick(data) {
    let obj = {
      layer: this.selectedLayer,
      data: data,
    };
    this.onClickRow.emit(obj);
  }

  onKeyUpSearch($event) { 
    this.searchKey = $event.search_string;
  }

  submitSearchAttributes() { 
    this.onSubmitSearch.emit({ value: this.searchKey });
  }
}
