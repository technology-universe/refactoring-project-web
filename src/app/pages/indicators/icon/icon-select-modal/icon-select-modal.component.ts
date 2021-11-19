import { Component, Output, OnInit, TemplateRef, ViewChild, EventEmitter } from '@angular/core'
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { environment } from '@env/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Constant } from '@core/constant/api-main/Constant';
import { CacheAll } from '@core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';

import { IconModel } from '../../shared/models/icon.model';
import { IconService } from '../../shared/services/icon.service';
import { ReportModel } from '../../shared/models/report.model';
import { ReportService } from '../../shared/services/report.service';

@Component({
  selector: 'app-icon-select-modal',
  templateUrl: './icon-select-modal.component.html',
  styleUrls: ['./icon-select-modal.component.scss']
})
export class IconSelectModalComponent implements OnInit {
	apiUrl = environment.MAIN_API_URL;
	folder = Constant.INDICATOR_ICON_DOWNLOAD.replace("{id}", "");

	@ViewChild('modalIconReport') private modalContent: TemplateRef<IconSelectModalComponent>;
	private modalRef: NgbModalRef
	@Output() passEntry: EventEmitter<any> = new EventEmitter();

	report: ReportModel;
	
	actionFormGroup: FormGroup;

	icons: IconModel[] = [];

	treeNodes: TreeNode[] = [];
	treeService: TreeService;
	hideIcon: boolean;
	selectedNode: TreeNode;

	constructor(private modalService: NgbModal
		, private iconService: IconService
		, public reportService: ReportService

		, private http: HttpClient
		, public toast: ToastrService
		, public translate: TranslateService) { }

	ngOnInit(): void {
		this.hideIcon = true;

		this.actionFormGroup = new FormGroup({
			id: new FormControl(''),
			iconId: new FormControl(''),
			iconImage: new FormControl(''),
		});
	}

	open() {
		this.modalRef = this.modalService.open(this.modalContent)
		this.modalRef.result.then()
	}

	close() {
		this.modalRef.close();
		this.passEntry.emit();
	}

	get id() {
		return this.actionFormGroup.get('id');
	}

	get iconId() {
		return this.actionFormGroup.get('iconId');
	}
	
	get actionFormGroupComtrol() {
		return this.actionFormGroup.controls;
	}

	async loadIcon() {
        try {
            const result = <ApiReturnModel>await this.iconService.search("1", this.report.reportId, "", "", "").toPromise();
            if (result.code == 0) {
                this.icons = result.data.filter(x => x.show == "1");
				let icon = this.icons.find(x => x.id == this.report.iconId);

				this.actionFormGroup.patchValue({
					"iconId": icon.id,
					"iconImage": icon.description
				});

            } else {
                this.toast.error(result.message);
            }
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

	async submit() {
		this.report.iconId = this.iconId.value;

		try {
			this.reportService.update(this.report).subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.toast.success(this.translate.instant("update-success"));
					this.close();
				} else {
					this.toast.error(result.message);
				}
			}, error => {
				this.toast.error(error.statusText);
			})
		} catch (error) {
			this.toast.error(error.statusText);
		}
	}

	onIconSelect(id: string) {
		this.actionFormGroup.patchValue({
			"iconId": id,
			"iconImage": this.icons.find(x => x.id == id).description
		});

		this.hideIcon = true;
	}

	deleteIconSelect() {
		this.actionFormGroup.patchValue({
			"iconId": "",
			"iconImage": ""
		});
		this.hideIcon = true;
	}
}
