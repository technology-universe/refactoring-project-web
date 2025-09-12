import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { PlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';

import { TimeModel } from '../../shared/models/time.model';
import { TimeService } from '../../shared/services/time.service';
import { ValueTargetModel } from '../../shared/models/value-target.model';
import { ValueTargetListTargetModel } from '../../shared/models/value-target-listtarget.model';
import { ValueTargetService } from '../../shared/services/value-target.service';
import { UnitModel } from '../../../category/shared/models/unit.model';
import { UnitService } from '../../../category/shared/services/unit.service';
import { PlanForecastModel } from '../../shared/models/plan-forecast.model';
import { PlanForecastService } from '../../shared/services/plan-forecast.service';
import { Basic } from '@app/core/lib/basic';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import * as XLSX from 'xlsx';
import { ExportResultModalComponent } from '@app/reused/export-result-modal/export-result-modal.component';

@Component({
  selector: 'app-create',
  templateUrl: './add-data.component.html',
  styleUrls: ['./add-data.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class AddDataComponent implements OnInit {
  year: string = '';
  planId: string;
  planDetail: PlanModel;
  timeId: string;

  isCreatePage: boolean;
  actionFormGroup: FormGroup;
  module: string;

  treeNodes: TreeNode[] = [];
  treeService: TreeService;

  units: UnitModel[] = [];
  times: TimeModel[] = [];
  currentTimeId: string;

  valueTargetListTargets: ValueTargetListTargetModel[];
  valueUnitName: string = '';
  amountUnitName: string = '';

  isLoading: boolean;
  scrollHeight: string;
  isCreateData: boolean = false;

  @ViewChild(FileUploadModalComponent)
  _uploadFileModal: FileUploadModalComponent;
  @ViewChild(ExportResultModalComponent)
  private _exportResultModalComponent: ExportResultModalComponent;
  @ViewChild('confirmCreateDataModal') creaetDataModal;
  title: string;
  subTitle: string;
  modalType: string;
  version: string = 'V3';

  frozenheaderHeight: string;

  fileTypeCode: string = 'DynamicImport';
  fileUpload: File[] = [];
  fileUploaded: FilesUploadModelV2[] = [];
  excelFileData: any;

  constructor(
    public planService: PlanService,
    private valueTargetService: ValueTargetService,
    private timeService: TimeService,
    private unitService: UnitService,
    private planForecastService: PlanForecastService,

    private router: Router,
    public activatedRoute: ActivatedRoute,
    public translate: TranslateService,
    public toast: ToastrService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.planId = params.id;
    });

    if (this.router.url.includes('/indicators/planning')) {
      this.module = 'planning';
    } else if (this.router.url.includes('/indicators/value-target')) {
      this.module = 'value-target';
    } else {
      this.module = 'report';
    }

    this.activatedRoute.queryParams.subscribe((params) => {
      this.timeId = params['TimeId'];
      this.year = params['year'];
    });

    if (this.timeId) {
      this.isCreatePage = false;
    } else {
      this.isCreatePage = true;
    }

    this.treeService = new TreeService();
    this.treeService.expandAll = true;
  }

  async ngOnInit(): Promise<void> {
    if (this.isCreatePage) {
      this.actionFormGroup = new FormGroup({
        id: new FormControl(''),
        name: new FormControl({ value: '', disabled: true }, [
          Validators.required,
        ]),
        timeId: new FormControl('', [Validators.required]),
      });
    } else {
      this.actionFormGroup = new FormGroup({
        id: new FormControl(''),
        name: new FormControl({ value: '', disabled: true }, [
          Validators.required,
        ]),
        timeId: new FormControl({ value: '', disabled: true }, [
          Validators.required,
        ]),
      });
    }

    await this.loadTime();
    await this.loadUnit();
    await this.loadData();
    await this.loadNodes();
    // this.setDefaultTimeId();
    this.router.routeReuseStrategy.shouldReuseRoute = () => false;
  }

  createFormGroup() {
    for (let i = 0; i < this.valueTargetListTargets.length; ++i) {
      const node = this.valueTargetListTargets[i];

      this.actionFormGroup.addControl(
        'valueTarget-valueUnitId-' + node.id,
        new FormControl(node.valueUnitId)
      );
      this.actionFormGroup.addControl(
        'valueTarget-valueUnitName-' + node.id,
        new FormControl(node.valueUnitName)
      );
      this.actionFormGroup.addControl(
        'valueTarget-amountUnitId-' + node.id,
        new FormControl(node.amountUnitId)
      );
      this.actionFormGroup.addControl(
        'valueTarget-amountUnitName-' + node.id,
        new FormControl(node.amountUnitName)
      );

      this.actionFormGroup.addControl(
        'valueTarget-amount-' + node.id,
        new FormControl(this.stringToNumber(node.amount))
      );
      this.actionFormGroup.addControl(
        'valueTarget-value-' + node.id,
        new FormControl(this.stringToNumber(node.value))
      );
      this.actionFormGroup.addControl(
        'valueTarget-compare1-' + node.id,
        new FormControl(this.stringToNumber(node.compare1))
      );
      this.actionFormGroup.addControl(
        'valueTarget-compare1Amount-' + node.id,
        new FormControl(this.stringToNumber(node.compare1Amount))
      );
      this.actionFormGroup.addControl(
        'valueTarget-compare2-' + node.id,
        new FormControl(this.stringToNumber(node.compare2))
      );
      this.actionFormGroup.addControl(
        'valueTarget-compare2Amount-' + node.id,
        new FormControl(this.stringToNumber(node.compare2Amount))
      );
      this.actionFormGroup.addControl(
        'valueTarget-compare3-' + node.id,
        new FormControl(this.stringToNumber(node.compare3))
      );
      this.actionFormGroup.addControl(
        'valueTarget-compare3Amount-' + node.id,
        new FormControl(this.stringToNumber(node.compare3Amount))
      );
      this.actionFormGroup.addControl(
        'valueTarget-data1Value-' + node.id,
        new FormControl(this.stringToNumber(node.data1Value))
      );
      this.actionFormGroup.addControl(
        'valueTarget-data1Amount-' + node.id,
        new FormControl(this.stringToNumber(node.data1Amount))
      );
      this.actionFormGroup.addControl(
        'valueTarget-data2Value-' + node.id,
        new FormControl(this.stringToNumber(node.data2Value))
      );
      this.actionFormGroup.addControl(
        'valueTarget-data2Amount-' + node.id,
        new FormControl(this.stringToNumber(node.data2Amount))
      );
      this.actionFormGroup.addControl(
        'valueTarget-data3Value-' + node.id,
        new FormControl(this.stringToNumber(node.data3Value))
      );
      this.actionFormGroup.addControl(
        'valueTarget-data3Amount-' + node.id,
        new FormControl(this.stringToNumber(node.data3Amount))
      );
      this.actionFormGroup.addControl(
        'valueTarget-data4Value-' + node.id,
        new FormControl(this.stringToNumber(node.data4Value))
      );
      this.actionFormGroup.addControl(
        'valueTarget-data4Amount-' + node.id,
        new FormControl(this.stringToNumber(node.data4Amount))
      );
      this.actionFormGroup.addControl(
        'valueTarget-data5Value-' + node.id,
        new FormControl(this.stringToNumber(node.data5Value))
      );
      this.actionFormGroup.addControl(
        'valueTarget-data5Amount-' + node.id,
        new FormControl(this.stringToNumber(node.data5Amount))
      );
    }

    if (this.valueTargetListTargets.length > 0) {
      this.valueUnitName = this.valueTargetListTargets[0].valueUnitName
        ? '(' + this.valueTargetListTargets[0].valueUnitName + ')'
        : '';
      this.amountUnitName = this.valueTargetListTargets[0].amountUnitName
        ? '(' + this.valueTargetListTargets[0].amountUnitName + ')'
        : '';
    }
  }

  get id() {
    return this.actionFormGroup.get('id');
  }

  get name() {
    return this.actionFormGroup.get('name');
  }

  get actionFormGroupComtrol() {
    return this.actionFormGroup.controls;
  }

  async loadData() {
    try {
      const result = <ApiReturnModel>(
        await this.planService.getDetail(this.planId).toPromise()
      );
      if (result.code == 0) {
        this.planDetail = result.data;
        if (this.planDetail.reportId === '6')
          this.currentTimeId = this.times.find((x) => x.type === 3)?.id;
        this.actionFormGroup.setValue({
          id: this.planDetail.id,
          name: this.planDetail.name,
          timeId: this.isCreatePage
            ? this.currentTimeId
              ? this.currentTimeId
              : this.times[0].id
            : this.timeId,
        });
        this.planDetail = result.data;

        // PlanForecast
        /* const result2 = <ApiReturnModel>await this.planForecastService.search("", "" , "", this.planId).toPromise();
                if(result2.code == 0) {
                    let planForecastModels: PlanForecastModel[] = result2.data;
                    if(planForecastModels.length > 0) {
                        this.planForecastId = planForecastModels[planForecastModels.length - 1].id;
                    }
                } */

        if (this.planDetail.report.reportType == '1') {
          this.scrollHeight = (window.innerHeight - 350).toString() + 'px';
        } else if (this.planDetail.report.reportType == '2') {
          this.scrollHeight = (window.innerHeight - 430).toString() + 'px';
        } else {
          this.scrollHeight = (window.innerHeight - 420).toString() + 'px';
        }
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  async loadTime() {
    try {
      const result = <ApiReturnModel>(
        await this.timeService
          .search('', '', '', '', this.year ?? '', '')
          .toPromise()
      );
      // const result = <ApiReturnModel>await this.timeService.getList().toPromise();
      if (result.code == 0) {
        this.times = result.data.filter((x) => x.show == '1');

        let date = new Date();
        let firstDay = new Date(
          date.getFullYear(),
          date.getMonth(),
          1
        ).getTime();
        const t = this.times.find(
          (x) => new Date(x.startDate).getTime() == firstDay
        );
        this.currentTimeId = t ? t.id : null;
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  async loadUnit() {
    try {
      const result = <ApiReturnModel>(
        await this.unitService.getList('', '', '').toPromise()
      );
      if (result.code == 0) {
        this.units = result.data;
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  // DropDown Tree
  json2TreeNode(jsonNode: any): TreeNode {
    let newNode: TreeNode = {
      key: jsonNode.id,
      label: jsonNode.name,

      leaf: jsonNode.childCount == 0,
      data: {
        id: jsonNode.id,
        name: jsonNode.name,
        description: jsonNode.description,

        valueUnitId: jsonNode.valueUnitId,
        valueUnitName: jsonNode.valueUnitName,
        amountUnitId: jsonNode.amountUnitId,
        amountUnitName: jsonNode.amountUnitName,

        amount: jsonNode.amount,
        value: jsonNode.value,
        compare1: jsonNode.compare1,
        compare1Amount: jsonNode.compare1Amount,
        compare2: jsonNode.compare2,
        compare2Amount: jsonNode.compare2Amount,
        compare3: jsonNode.compare3,
        compare3Amount: jsonNode.compare3Amount,
        data1Value: jsonNode.data1Value,
        data1Amount: jsonNode.data1Amount,
        data2Value: jsonNode.data2Value,
        data2Amount: jsonNode.data2Amount,
        data3Value: jsonNode.data3Value,
        data3Amount: jsonNode.data3Amount,
        data4Value: jsonNode.data4Value,
        data4Amount: jsonNode.data4Amount,
        data5Value: jsonNode.data5Value,
        data5Amount: jsonNode.data5Amount,
      },
    };
    return newNode;
  }

  async loadNodes() {
    try {
      this.isLoading = true;

      const result = <ApiReturnModel>(
        await this.valueTargetService
          .getTargetList(
            this.planId,
            this.timeId == undefined ? '0' : this.timeId
          )
          .toPromise()
      );
      if (result.code == 0) {
        this.valueTargetListTargets = result.data;
        this.createFormGroup();

        for (let i = 0; i < this.valueTargetListTargets.length; ++i) {
          const valueTargetListTarget = this.valueTargetListTargets[i];
          let treeNode = this.json2TreeNode(valueTargetListTarget);
          let treeNodeItem = new TreeNodeItem(
            valueTargetListTarget.id,
            valueTargetListTarget.parentId,
            treeNode
          );
          this.treeService.nodeArray.push(treeNodeItem);
        }

        this.treeService.buildTree();
        this.treeNodes = this.treeService.treeNodes;
      } else {
        this.toast.error(result.message);
      }

      this.isLoading = false;
    } catch (error) {
      this.toast.error(error.message);
      this.isLoading = false;
    }
  }

  back() {
    this.router.navigate(['indicators/' + this.module + '/time', this.planId], {
      queryParams: { year: this.year },
    });
  }

  async saveData() {
    const form = this.actionFormGroup.value;

    if (this.timeId) {
      // Xóa ValueTarget cũ
      for (let i = 0; i < this.valueTargetListTargets.length; ++i) {
        const vt = this.valueTargetListTargets[i];
        if (vt.valueTargetId) {
          const resultDelete = <ApiReturnModel>(
            await this.valueTargetService.delete(vt.valueTargetId).toPromise()
          );
          if (resultDelete.code != 0) throw new Error(resultDelete.message);
        }
      }
    } else {
      let resultCheck = <ApiReturnModel>(
        await this.valueTargetService.getTimeList(this.planId).toPromise()
      );
      if (resultCheck.code == 0) {
        let checker = resultCheck.data.find(
          (x) => x.id == this.actionFormGroup.value['timeId']
        );
        if (checker && this.planDetail.report.reportType !== '6') {
          throw new Error('Dữ liệu chỉ tiêu của tháng này đã tồn tại.');
        }
        if (checker && this.planDetail.report.reportType === '6') {
          throw new Error('Dữ liệu chỉ tiêu của năm này đã tồn tại.');
        }
      } else {
        throw new Error(resultCheck.message);
      }
    }

    for (let i = 0; i < this.valueTargetListTargets.length; ++i) {
      const valueTarget = this.valueTargetListTargets[i];

      let amountUnitId = form['valueTarget-amountUnitId-' + valueTarget.id];
      let valueUnitId = form['valueTarget-valueUnitId-' + valueTarget.id];

      let amount = form['valueTarget-amount-' + valueTarget.id];
      let value = form['valueTarget-value-' + valueTarget.id];
      let compare1 = form['valueTarget-compare1-' + valueTarget.id];
      let compare1Amount = form['valueTarget-compare1Amount-' + valueTarget.id];
      let compare2 = form['valueTarget-compare2-' + valueTarget.id];
      let compare2Amount = form['valueTarget-compare2Amount-' + valueTarget.id];
      let compare3 = form['valueTarget-compare3-' + valueTarget.id];
      let compare3Amount = form['valueTarget-compare3Amount-' + valueTarget.id];
      let data1Value = form['valueTarget-data1Value-' + valueTarget.id];
      let data1Amount = form['valueTarget-data1Amount-' + valueTarget.id];
      let data2Value = form['valueTarget-data2Value-' + valueTarget.id];
      let data2Amount = form['valueTarget-data2Amount-' + valueTarget.id];
      let data3Value = form['valueTarget-data3Value-' + valueTarget.id];
      let data3Amount = form['valueTarget-data3Amount-' + valueTarget.id];
      let data4Value = form['valueTarget-data4Value-' + valueTarget.id];
      let data4Amount = form['valueTarget-data4Amount-' + valueTarget.id];
      let data5Value = form['valueTarget-data5Value-' + valueTarget.id];
      let data5Amount = form['valueTarget-data5Amount-' + valueTarget.id];

      const reqObjectData = {
        planId: this.planDetail.id,
        plan: this.planDetail.id ? { id: this.planDetail.id } : undefined,
        targetId: valueTarget.id,
        target: valueTarget.id ? { id: valueTarget.id } : undefined,
        timeId: this.isCreatePage
          ? this.actionFormGroup.value['timeId']
          : this.timeId,
        time: { id: this.isCreatePage
          ? this.actionFormGroup.value['timeId']
          : this.timeId },
        planForecastId: this.planDetail.forecastId
          ? this.planDetail.forecastId
          : null,
        planForecast: this.planDetail.forecastId ? { id: this.planDetail.forecastId } : undefined,

        amountUnitId: amountUnitId,
        amountUnit: amountUnitId ? { id: amountUnitId } : undefined,
        valueUnitId: valueUnitId,
        valueUnit: valueUnitId ? { id: valueUnitId } : undefined,

        amount: this.numberToString(amount),
        value: this.numberToString(value),
        compare1: this.numberToString(compare1),
        compare1Amount: this.numberToString(compare1Amount),
        compare2: this.numberToString(compare2),
        compare2Amount: this.numberToString(compare2Amount),
        compare3: this.numberToString(compare3),
        compare3Amount: this.numberToString(compare3Amount),
        data1Value: this.numberToString(data1Value),
        data1Amount: this.numberToString(data1Amount),
        data2Value: this.numberToString(data2Value),
        data2Amount: this.numberToString(data2Amount),
        data3Value: this.numberToString(data3Value),
        data3Amount: this.numberToString(data3Amount),
        data4Value: this.numberToString(data4Value),
        data4Amount: this.numberToString(data4Amount),
        data5Value: this.numberToString(data5Value),
        data5Amount: this.numberToString(data5Amount),
      };

      const result = <ApiReturnModel>(
        await this.valueTargetService.create(reqObjectData).toPromise()
      );
      if (result.code != 0) throw new Error(result.message);
    }
  }

  async submit(isRedirect: boolean) {
    try {
      this.isLoading = true;
      if (this.valueTargetListTargets.length == 0) {
        this.toast.error('Chưa khởi tạo chỉ tiêu.');
      } else {
        await this.saveData();

        if (this.isCreatePage) {
          this.toast.success(this.translate.instant('create-success'));
        } else {
          this.toast.success(this.translate.instant('update-success'));
        }

        if (isRedirect) {
          this.router.navigate(['/indicators/planning/time', this.planId], {
            queryParams: { Module: this.module, year: this.year },
          });
        } else {
          this.router.navigated = false;
          this.router.navigate(['indicators/planning/add-data', this.planId], {
            queryParams: { Module: this.module, year: this.year },
          });
        }
      }
      this.isLoading = false;
    } catch (error) {
      this.toast.error(error);
      this.isLoading = false;
    }
  }

  async onTimeIdChange(id: string) {
    this.isCreateData = true;

    let selTime = this.times.find((x) => x.id == id);
    if (selTime && (selTime.type == 2 || selTime.type == 3)) {
      this.isCreateData = true;
    } else {
      this.isCreateData = false;
    }
  }
  // setDefaultTimeId(): void {
  //   const matchingTime = this.times.find(time => time.name === `Cả năm ${this.planDetail.year}`);
  //   if (matchingTime) {
  //     this.actionFormGroup.get('timeId')?.setValue(matchingTime.id);
  //   }
  // }

  handleOpenImportExcelModal() {
    //   if (matchingTime) {
    const modalTitle = 'Tải tập tin';
    //     this.actionFormGroup.get('timeId')?.setValue(matchingTime.id);
    const title = '';
    const subTitle = '';
    this._uploadFileModal.open(modalTitle, title, subTitle);
  }
  handleDownloadTemplateImportData() {
    this.valueTargetService.downloadTemplate(this.planId).subscribe(
      (rs) => {
        if (rs.type === 'application/json') {
          rs.text().then((text) => {
            const response = JSON.parse(text) as ApiReturnModel;
            this.toast.error(response.message);
          });
          return;
        }
        Basic.exportExcelTemplate(rs, this.planDetail.name);
      },
      (error) => {
        this.toast.error(error.message);
        //   }
      }
    );
  }
  handleSubmitUploadFile($event) {
    this.fileUpload = [...$event?.fileUpload];
    this.fileUploaded = [...$event?.fileUploaded];
    if (!this.fileUpload || !this.fileUploaded) return;
    const formData = new FormData();
    for (const file of this.fileUpload) {
      formData.append('file', file);
      // }
    }
    this.readChooseFile();
    this._importExcelTemplate(formData);
  }
  readChooseFile() {
    const file = this.fileUpload?.[0];
    if (!file) return;
    //read excel  with file reader & xlsx
    const reader: FileReader = new FileReader();
    reader.readAsBinaryString(file);
    reader.onload = (e: any) => {
      const binarystr: string = e.target.result;
      const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });
      const wsname: string = wb.SheetNames[0];
      const ws: XLSX.WorkSheet = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      this.excelFileData = data;
      if (['2', '4'].includes(this.planDetail?.report?.reportId)) {
        this.excelFileData.shift();
      }
    };
  }
  private _importExcelTemplate(data: FormData) {
    const timeId = this.actionFormGroup.value['timeId'];
    this.valueTargetService.importReport(this.planId, timeId, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0 || result.code === 6) {
          this._exportResultModalComponent.openAllColumn(
            this.excelFileData,
            result.data
          );
          if (result?.data?.totalFail === 0) this.back();
          return;
        }
        this.toast.error(result.message);
      },
      (error) => {
        this.toast.error(error.message);
      },
      () => {
        this.fileUpload = [];
        this.fileUploaded = [];
      }
    );
  }

  createData() {
    this.title = 'Tổng hợp dữ liệu năm';
    this.subTitle =
      'Bạn có chắc chắn muốn tạo dữ liệu bằng các tổng hợp các tháng trong năm? Dữ liệu đã nhập bên dưới sẽ được ghi đè.';
    this.modalType = 'insert';
    this.creaetDataModal.open();
  }

  string2Number(src: string) {
    src = src.replace(',', '');
    src = src.replace(' ', '');
    //src = src.replace(".", ",");
    return Number(src);
  }

  number2String(src: number) {
    return src.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  fixNumber(src: number) {
    return Number(src.toFixed(10));
  }

  async submitCreateData($event) {
    this.creaetDataModal.close();

    let currentTimeModelId = this.isCreatePage
      ? this.actionFormGroup.value['timeId']
      : this.timeId;
    let currentTimeModel = this.times.find((x) => x.id == currentTimeModelId);

    const result1 = <ApiReturnModel>(
      await this.valueTargetService.getTimeList(this.planId).toPromise()
    );
    if (result1.code == 0) {
      let timeModelList: TimeModel[] = result1.data;
      let valueTargetByTimeList = [];
      for (let i = 0; i < timeModelList.length; ++i) {
        if (currentTimeModel.type == 2) {
          // Chỉ lấy 6 tháng đầu năm
          let startDate = new Date(timeModelList[i].startDate);
          if (startDate.getMonth() > 6) {
            continue;
          }
        }

        if (timeModelList[i].type == 1) {
          const result2 = <ApiReturnModel>(
            await this.valueTargetService
              .getTargetList(this.planId, timeModelList[i].id)
              .toPromise()
          );
          if (result2.code == 0) {
            let valueTarget: ValueTargetModel[] = result2.data;
            valueTargetByTimeList.push(valueTarget);
          }
        }
      }

      if (valueTargetByTimeList.length > 0) {
        this.valueTargetListTargets.forEach((valueTargetListTarget) => {
          let amount: number = 0,
            value: number = 0,
            compare1: number = 0,
            compare1Amount: number = 0,
            compare2: number = 0,
            compare2Amount: number = 0,
            compare3: number = 0,
            compare3Amount: number = 0,
            data1Amount: number = 0,
            data1Value: number = 0,
            data2Amount: number = 0,
            data2Value: number = 0,
            data3Amount: number = 0,
            data3Value: number = 0,
            data4Amount: number = 0,
            data4Value: number = 0,
            data5Amount: number = 0,
            data5Value: number = 0;

          for (let i = 0; i < valueTargetByTimeList.length; ++i) {
            const vlList = valueTargetByTimeList[i];
            const vl = vlList.find((x) => x.id == valueTargetListTarget.id);

            amount = this.fixNumber(
              amount + (vl.amount ? this.string2Number(vl.amount) : 0)
            );
            value = this.fixNumber(
              value + (vl.value ? this.string2Number(vl.value) : 0)
            );
            compare1 = this.fixNumber(
              compare1 + (vl.compare1 ? this.string2Number(vl.compare1) : 0)
            );
            compare1Amount = this.fixNumber(
              compare1Amount +
                (vl.compare1Amount ? this.string2Number(vl.compare1Amount) : 0)
            );
            compare2 = this.fixNumber(
              compare2 + (vl.compare2 ? this.string2Number(vl.compare2) : 0)
            );
            compare2Amount = this.fixNumber(
              compare2Amount +
                (vl.compare2Amount ? this.string2Number(vl.compare2Amount) : 0)
            );
            compare3 = this.fixNumber(
              compare3 + (vl.compare3 ? this.string2Number(vl.compare3) : 0)
            );
            compare3Amount = this.fixNumber(
              compare3Amount +
                (vl.compare3Amoun ? this.string2Number(vl.compare3Amount) : 0)
            );
            data1Value = this.fixNumber(
              data1Value +
                (vl.data1Value ? this.string2Number(vl.data1Value) : 0)
            );
            data1Amount = this.fixNumber(
              data1Amount +
                (vl.data1Amount ? this.string2Number(vl.data1Amount) : 0)
            );
            data2Value = this.fixNumber(
              data2Value +
                (vl.data2Value ? this.string2Number(vl.data2Value) : 0)
            );
            data2Amount = this.fixNumber(
              data2Amount +
                (vl.data2Amount ? this.string2Number(vl.data2Amount) : 0)
            );
            data3Value = this.fixNumber(
              data3Value +
                (vl.data3Value ? this.string2Number(vl.data3Value) : 0)
            );
            data3Amount = this.fixNumber(
              data3Amount +
                (vl.data3Amount ? this.string2Number(vl.data3Amount) : 0)
            );
            data4Value = this.fixNumber(
              data4Value +
                (vl.data4Value ? this.string2Number(vl.data4Value) : 0)
            );
            data4Amount = this.fixNumber(
              data4Amount +
                (vl.data4Amount ? this.string2Number(vl.data4Amount) : 0)
            );
            data5Value = this.fixNumber(
              data5Value +
                (vl.data5Value ? this.string2Number(vl.data5Value) : 0)
            );
            data5Amount = this.fixNumber(
              data5Amount +
                (vl.data5Amount ? this.string2Number(vl.data5Amount) : 0)
            );
          }

          valueTargetListTarget.amount = amount
            ? this.number2String(amount)
            : '';
          valueTargetListTarget.value = value ? this.number2String(value) : '';
          //valueTargetListTarget.compare1 = compare1 ? this.number2String(compare1) : "";
          //valueTargetListTarget.compare1Amount = this.number2String(compare1Amount);
          //valueTargetListTarget.compare2 = compare2 ? this.number2String(compare2) : "";
          //valueTargetListTarget.compare2Amount = compare2Amount ? this.number2String(compare2Amount): "";
          //valueTargetListTarget.compare3 = compare3 ? this.number2String(compare3): "";
          //valueTargetListTarget.compare3Amount = compare3Amount ? this.number2String(compare3Amount): "";
          valueTargetListTarget.data1Value = data1Value
            ? this.number2String(data1Value)
            : '';
          valueTargetListTarget.data1Amount = data1Amount
            ? this.number2String(data1Amount)
            : '';
          valueTargetListTarget.data2Value = data2Value
            ? this.number2String(data2Value)
            : '';
          valueTargetListTarget.data2Amount = data2Amount
            ? this.number2String(data2Amount)
            : '';
          valueTargetListTarget.data3Value = data3Value
            ? this.number2String(data3Value)
            : '';
          valueTargetListTarget.data3Amount = data3Amount
            ? this.number2String(data3Amount)
            : '';
          valueTargetListTarget.data4Value = data4Value
            ? this.number2String(data4Value)
            : '';
          valueTargetListTarget.data4Amount = data4Amount
            ? this.number2String(data4Amount)
            : '';
          valueTargetListTarget.data5Value = data5Value
            ? this.number2String(data5Value)
            : '';
          valueTargetListTarget.data5Amount = data5Amount
            ? this.number2String(data5Amount)
            : '';
        });

        for (let i = 0; i < this.valueTargetListTargets.length; ++i) {
          const node = this.valueTargetListTargets[i];

          this.actionFormGroup.controls[
            'valueTarget-amount-' + node.id
          ].setValue(node.amount);
          this.actionFormGroup.controls[
            'valueTarget-value-' + node.id
          ].setValue(node.value);

          this.actionFormGroup.controls[
            'valueTarget-compare1-' + node.id
          ].setValue(node.compare1);
          this.actionFormGroup.controls[
            'valueTarget-compare1Amount-' + node.id
          ].setValue(node.compare1Amount);
          this.actionFormGroup.controls[
            'valueTarget-compare2-' + node.id
          ].setValue(node.compare2);
          this.actionFormGroup.controls[
            'valueTarget-compare2Amount-' + node.id
          ].setValue(node.compare2Amount);
          this.actionFormGroup.controls[
            'valueTarget-compare3-' + node.id
          ].setValue(node.compare3);
          this.actionFormGroup.controls[
            'valueTarget-compare3Amount-' + node.id
          ].setValue(node.compare3Amount);
          this.actionFormGroup.controls[
            'valueTarget-data1Value-' + node.id
          ].setValue(node.data1Value);
          this.actionFormGroup.controls[
            'valueTarget-data1Amount-' + node.id
          ].setValue(node.data1Amount);
          this.actionFormGroup.controls[
            'valueTarget-data2Value-' + node.id
          ].setValue(node.data2Value);
          this.actionFormGroup.controls[
            'valueTarget-data2Amount-' + node.id
          ].setValue(node.data2Amount);
          this.actionFormGroup.controls[
            'valueTarget-data3Value-' + node.id
          ].setValue(node.data3Value);
          this.actionFormGroup.controls[
            'valueTarget-data3Amount-' + node.id
          ].setValue(node.data3Amount);
          this.actionFormGroup.controls[
            'valueTarget-data4Value-' + node.id
          ].setValue(node.data4Value);
          this.actionFormGroup.controls[
            'valueTarget-data4Amount-' + node.id
          ].setValue(node.data4Amount);
          this.actionFormGroup.controls[
            'valueTarget-data5Value-' + node.id
          ].setValue(node.data5Value);
          this.actionFormGroup.controls[
            'valueTarget-data5Amount-' + node.id
          ].setValue(node.data5Amount);
        }
      }
    } else {
      this.toast.error(result1.message);
    }
  }

  stringToNumber(value: any): string {
    return value?.toString()?.replace('.', ',') ?? '';
  }
  numberToString(value: any): string {
    return value?.toString()?.replace(',', '.') ?? '';
  }
}
