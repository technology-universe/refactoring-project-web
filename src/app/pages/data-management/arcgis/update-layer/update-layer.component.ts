import { 
  Component, OnInit, Input, OnChanges, AfterContentInit, 
  ViewChild, ElementRef, SimpleChanges, 
  Output, EventEmitter } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms'
import { UpdateLayerMenu, Ward } from "../../shared/models/menu"

import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';
@Component({
  selector: 'update-layer',
  templateUrl: './update-layer.component.html',
  styleUrls: ['./update-layer.component.scss']
})
export class UpdateLayerComponent implements OnInit, OnChanges, AfterContentInit {
  @Input() flagChange;
  @Input() listData: UpdateLayerMenu;
  @Input() listMethod: {
    "draw": () => void,
    "clear": () => void,
    "moveTo": (coordinates, zoom) => void,
    "changeMenu": () => void
  };
  @Output('sendData') sendData = new EventEmitter<Object>()
  public fileName: string = "No File";
  public isExcelFile: boolean;
  public wardDataForm;
  public updateAdvance;
  public importWards: Ward[] = [];
  public listWardShowTable: Ward[] = [];
  public active: string = "basic";
  public scrollbarConfig: PerfectScrollbarConfigInterface = {suppressScrollX: false };
  constructor() {
    this.wardDataForm = new FormGroup({
      layer: new FormControl("", [Validators.required]),
      label: new FormControl('', [Validators.required]),
      lat: new FormControl('', [Validators.required]),
      lon: new FormControl("", [Validators.required])
    })
    this.updateAdvance = new FormGroup({
      layer: new FormControl("", [Validators.required])
    })
  }

  ngOnInit(): void {
  }
  ngOnChanges(): void {
    if (this.active !== "basic") {
      this.listMethod["clear"]()
    }
    this.wardDataForm.patchValue({
      lat: this.listData["coordinates"]?.[0] | 0,
      lon: this.listData["coordinates"]?.[1] | 0
    })
  }
  ngAfterContentInit(): void { }

  public getSelectedBasic(event) {
    this.wardDataForm.patchValue({
      "layer": event.value
    })
  }
  public getSelectedAdvance(event) {
    this.updateAdvance.patchValue({
      "layer": event.value
    })
  }
  public updateDataOfLayer(action) {
    if (action === "basic") {
      this.sendData.emit({
        "id": "10ef0022-5455-43d1-9944-078cfb994d28",
        "layer": this.wardDataForm.value["layer"]
      })
      console.log(this.wardDataForm.value)
      this.listMethod['changeMenu']()
    } else if (action === "advance") {
      console.log(this.importWards)
      console.log(this.updateAdvance.value)
    }
  }
  public cancelUpdate() {
    this.wardDataForm.reset()
    this.wardDataForm.patchValue({ layer: "" })
    this.listMethod["draw"]()
  }
  public cancelUpdateAdvance() {
    this.importWards = [];
  }
  public changeTab($event) {
    this.active = $event.nextId;
    if (this.active === "basic") {
      this.listMethod["draw"]()
    } else {
      this.listMethod["clear"]()
    }
  }

  public importFromFile(bstr: string): XLSX.AOA2SheetOpts {
    /* read workbook */
    const wb: XLSX.WorkBook = XLSX.read(bstr, { type: 'binary' });

    /* grab first sheet */
    const wsname: string = wb.SheetNames[0];
    const ws: XLSX.WorkSheet = wb.Sheets[wsname];

    /* save data */
    const data = <XLSX.AOA2SheetOpts>(XLSX.utils.sheet_to_json(ws, { header: 1 }));

    return data;
  }
  public getDataFileExcel(event) {
    const target: DataTransfer = <DataTransfer>(event.target);
    if (target.files.length !== 1) throw new Error('Need one files');
    this.fileName = target.files[0].name
    const reader: FileReader = new FileReader();
    reader.onload = (e: any) => {

      const bstr: string = e.target.result;
      const data = <any[]>this.importFromFile(bstr);

      const header: string[] = Object.getOwnPropertyNames(new Ward());
      const importedData = data.slice(1, data.length);

      this.importWards = importedData.map(arr => {
        const obj = {};
        for (let i = 0; i < header.length; i++) {
          const k = header[i];
          obj[k] = arr[i];
        }
        return <Ward>obj;
      })
      this.listWardShowTable = this.importWards.slice((this.page-1)*this.pageSize, this.page*this.pageSize)
    };
    reader.readAsBinaryString(target.files[0]);
  }
  public exportAsExcelFile(): void {
    // const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
    // const EXCEL_EXTENSION = '.xlsx';
    // const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.importWards);
    // const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
    // const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    // const data: Blob = new Blob([excelBuffer], { type: EXCEL_TYPE });
    FileSaver.saveAs('assets/file/new_data.xlsx', 'new_data.xlsx');
  }

  public moveToPoint(str: string) {
    const stdArrayString = str.replace(/[\[\]\s]/gi, "").split(',')
    const coordinates = [parseFloat(stdArrayString[0]), parseFloat(stdArrayString[1])]
    this.listMethod['moveTo'](coordinates, 14)
  }
  public page: number = 1;
  public pageSize: number = 5;
  public changePage($event) {
    this.page = $event as number;
    this.listWardShowTable = this.importWards.slice((this.page-1)*this.pageSize, this.page*this.pageSize)
  }
  get wardDataFormComtrol() {
    return this.wardDataForm.controls
  }
  get updateAdvanceControl() {
    return this.updateAdvance.controls
  }
}
