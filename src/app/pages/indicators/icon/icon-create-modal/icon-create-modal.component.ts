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

import { IconModel } from '../../shared/models/icon.model';
import { IconService } from '../../shared/services/icon.service';
import { ReportModel } from '../../shared/models/report.model';
import { ReportService } from '../../shared/services/report.service';

@Component({
	selector: 'app-icon-create-modal',
	templateUrl: './icon-create-modal.component.html',
	styleUrls: ['./icon-create-modal.component.scss']
})
export class IconCreateModalComponent implements OnInit {

	@ViewChild('modalIcon') private modalContent: TemplateRef<IconCreateModalComponent>;
	private modalRef: NgbModalRef
	@Output() passEntry: EventEmitter<any> = new EventEmitter();

	iconId: string;

	isCreatePage: boolean;
	actionFormGroup: FormGroup;
	iconDetail: IconModel;

	isShow: boolean;
	isUpload: boolean;

	reports: ReportModel[] = [];

	file: File;

	constructor(private modalService: NgbModal
		, private iconService: IconService
		, public reportService: ReportService

		, private http: HttpClient
		, public toast: ToastrService
		, public translate: TranslateService) { }

	ngOnInit(): void {
		this.loadReport();
		this.resetForm();
	}

	async resetForm() {
		this.actionFormGroup = new FormGroup({
			id: new FormControl(''),
			type: new FormControl('1'),
			reportId: new FormControl(''),
			description: new FormControl(''),
			path: new FormControl(''),
			show: new FormControl(''),
		});
		this.isShow = true;
		this.isUpload = false;
		this.file = null;
		if(this.reports.length > 0) {
			this.actionFormGroup.patchValue({
				"reportId": this.reports[0].reportId
			});
		}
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

	get icon() {
		return this.actionFormGroup.get('icon');
	}

	get actionFormGroupComtrol() {
		return this.actionFormGroup.controls;
	}

	async loadReport() {
        try {
            const result = <ApiReturnModel>await this.reportService.getList().toPromise();
            if (result.code == 0) {
                this.reports = result.data;
            } else {
                this.toast.error(result.message);
            }
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

	async loadData() {
		try {
			const result = <ApiReturnModel>await this.iconService.getDetail(this.iconId).toPromise();
			if (result.code == 0) {
				this.iconDetail = result.data;

				this.actionFormGroup.setValue({
					"id": this.iconDetail.id,
					"type": this.iconDetail.type,
					"reportId": this.iconDetail.type,
					"description": this.iconDetail.description,
					"path": this.iconDetail.path,
					"show": this.iconDetail.show
				});

				if (this.iconDetail.show == '0') {
					this.isShow = false;
				}
				else {
					this.isShow = true
				}

			} else {
				this.toast.error(result.message);
			}
		} catch (error) {
			this.toast.error(error.statusText);
		}
	}

	toggleShow() {
		this.isShow = !this.isShow;
	}

	async submit() {
		const form = this.actionFormGroup.value;
		let data = form as IconModel;
		data.type = data.type;
		data.fileName = this.isUpload ? this.file.name : null;
		data.fileContentType = this.isUpload ? this.file.type : null;
		data.show = this.isShow ? "1" : "0";
		
		if (data.id.toString() === '') {
			// Tạo mới
			try {
				const reqObjectData = {
					"type": data.type,
					"reportId": data.reportId,
					"description": data.description,
					"fileName": data.fileName,
					"fileContentType": data.fileContentType,
					"path": data.path,
					"show": data.show,
				}

				const result = <ApiReturnModel>await this.iconService.create(reqObjectData).toPromise();
				if (result.code == 0) {
					this.iconDetail = result.data;
					this.iconId = this.iconDetail.id;

					this.uploadFile();

					this.toast.success(this.translate.instant("create-success"));
					this.close();
				} else {
					this.toast.error(result.message);
				}
			} catch (error) {
				this.toast.error(error.statusText);
			}
		} else {
			// Cập nhật
			try {
				this.iconService.update(data).subscribe(rs => {
					let result = rs as ApiReturnModel;
					if (result.code == 0) {
						this.toast.success(this.translate.instant("update-success"));
						this.uploadFile();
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
	}

	onFileClick($event){
		$event.target.value = '';
	}

	onFileSelected($event) {
		this.file = $event.target.files[0] as File;
		this.isUpload = true;
	}

	onFileDelete(){
		this.file = null;
		this.isUpload = false;
	}

	uploadFile() {
		if (this.isUpload && this.iconId) {
			let token = CacheAll.getCookie(CacheConst.USER_TOKEN);
			let mainApiUrl = environment.MAIN_API_URL;

			const headers = new HttpHeaders({
				'Authorization': 'Bearer ' + token
			});
			const formData = new FormData();
			formData.append('file', this.file);

			const url = mainApiUrl.concat(Constant.INDICATOR_ICON_UPLOAD).replace('{id}', this.iconId);
			this.http.post(url, formData, { headers: headers }).subscribe(rs => {
				this.toast.success(this.translate.instant("indicator-icon-upload-success"));
			}, error => {
				this.toast.error(this.translate.instant("indicator-icon-upload-fail"));
			})
		}
	}
}
