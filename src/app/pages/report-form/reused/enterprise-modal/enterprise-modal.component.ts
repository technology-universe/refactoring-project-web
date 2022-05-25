import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ExtendedManagementService } from '@app/pages/maps/extended/shared/services/extended-management.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { LayerListModel } from '@app/shared/models/layerlist.model';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { SelectboxMultiChoiceTableComponent } from '../selectbox-multi-choice-table/selectbox-multi-choice-table.component';

@Component({
	selector: 'app-enterprise-modal',
	templateUrl: './enterprise-modal.component.html',
	styleUrls: ['./enterprise-modal.component.scss']
})
export class EnterpriseModalComponent implements OnInit {
	@ViewChild('selectboxObjClassId') _selectboxField: SelectboxWSearchComponent;
	@ViewChild('selectboxEnterpriseId') _selectboxEnterprise: SelectboxMultiChoiceTableComponent;

	@Output() onClick = new EventEmitter<string>();
	@Input() title: string;
	@Input() centerPage: boolean;
	@Input() size: string;

	@ViewChild('confirmModal') modal: any;

	code: string = "InspectionPlan";
	subCode: string = "";

	closeResult: string;
	modalReference: NgbModalRef;
	confirmData: any;

	selectionDataLayer: LayerListModel = new LayerListModel;
	objClassList: any;

	selectedEnterprise: any[] = [];
	listEnterprises: any;

	constructor(
		private authService: AuthService,
		private modalService: NgbModal,
		private extMgntService: ExtendedManagementService,
		private layerListService: LayerListService,
		private toast: ToastrService,
	) { }

	ngOnInit(): void {
		if (!this.centerPage) this.centerPage = false;
		if (!this.size) this.size = 'md'; //size: sm, md, lg
		this.loadObjClassData();
	}

	clickLink() {
		this.onClick.emit(this.confirmData);
	}

	open(data) {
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
	}

	loadObjClassData() {
		this.layerListService.getList("").subscribe(rs => {
			let result = rs as ApiReturnModel;
			if (result.code == 0) {
				this.objClassList = result.data;
				debugger
			} else {
				if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
			}
		}, error => {
			this.toast.error(error.message);
		})
	}

	getListEnterprises(layerCode: string, layerSubCode: string) {
		this.extMgntService.getListBaseEnt(layerCode, layerSubCode).subscribe(rs => {
			let result = rs as ApiReturnModel;
			if (result.code == 0) {
				this.listEnterprises = result.data;
				debugger
			} else {
				if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
			}
		}, error => {
			this.toast.error(error.message);
		})
	}

	onSelectDataLayer($event) {
		this.selectionDataLayer = $event.data;
		console.log("onSelectDataLayer", $event)
		this.getListEnterprises(this.selectionDataLayer.code, this.selectionDataLayer.subCode);
	}

	onSelectEnterprise($event) {
		console.log("onSelectEnterprise", $event);
		// this.selectedEnterprise = $event;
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
}
