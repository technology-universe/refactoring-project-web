import { Component, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { Log, Script } from '@app/core/models/rpa.model';
import { RpaService } from '@app/core/services/rpa/rpa.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-script-list',
  templateUrl: './script-list.component.html',
})
export class ScriptListComponent implements OnInit {
  @ViewChild('scriptFormModal') scriptFormModal: TemplateRef<any>;
  @ViewChild('scheduleModal') scheduleModal: TemplateRef<any>;
  @ViewChild('logModal') logModal: TemplateRef<any>;

  scripts: Script[] = [];
  logs: Log[] = [];
  currentPage = 1;
  totalPages = 1;
  loading = false;
  selectedScript: Script | null = null;
  selectedScriptId: string;
  selectedScriptName: string;
  selectedLog: Log | null = null;

  constructor(
    private rpaService: RpaService,
    private modalService: NgbModal,
    private toastrService: ToastrService
  ) {}

  ngOnInit(): void {
    this.fetchScripts();
  }

  fetchScripts(): void {
    this.loading = true;
    this.rpaService.getScripts(this.currentPage).subscribe({
      next: (res) => {
        this.scripts = res.data.content;
        this.totalPages = res.data.totalPages;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.fetchScripts();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.fetchScripts();
    }
  }

  openScriptForm(): void {
    this.selectedScript = null;
    this.modalService.open(this.scriptFormModal);
  }

  editScript(script: Script): void {
    this.selectedScript = { ...script };
    this.modalService.open(this.scriptFormModal);
  }

  saveScript(script: Partial<Script>): void {
    this.loading = true;
    const request = script.id
      ? this.rpaService.updateScript(script.id, script)
      : this.rpaService.createScript(script);
    request.subscribe({
      next: (response) => {
        const result = response as ApiReturnModel;
        if (result.code === 0) {
          this.fetchScripts();
          this.modalService.dismissAll();
          this.toastrService.success(result.message);
          return;
        }
        this.toastrService.error(result.message);
      },
      error: (error) => {
        this.loading = false;
        this.toastrService.error(error.message);
      },
    });
  }

  deleteScript(id: string): void {
    if (!confirm('Xóa script này?')) return;
    this.loading = true;
    this.rpaService.deleteScript(id).subscribe({
      next: (response) => {
        const result = response as ApiReturnModel;
        if (result.code === 0) {
          this.fetchScripts();
          this.modalService.dismissAll();
          this.toastrService.success(result.message);
          return;
        }
        this.toastrService.error(result.message);
      },
      error: (error) => {
        this.loading = false;
        this.toastrService.error(error.message);
      },
    });
  }

  runScript(id: string, code: string, event: Event): void {
    const button = event.target as HTMLElement;
    const statusSpan = document.getElementById(`status-${id}`);
    if (statusSpan) {
      statusSpan.innerHTML = `<span class='text-warning'>Đang thực hiện...</span> <button class='btn btn-sm btn-close ms-1'></button>`;
      statusSpan
        .querySelector('.btn-close')
        ?.addEventListener('click', () => (statusSpan.innerHTML = ''));
    }
    this.rpaService.runScript(id, code).subscribe({
      next: () => {
        if (statusSpan) {
          statusSpan.innerHTML = `<span class='text-success'>Thành công</span> <button class='btn btn-sm btn-close ms-1'></button>`;
          statusSpan
            .querySelector('.btn-close')
            ?.addEventListener('click', () => (statusSpan.innerHTML = ''));
        }
      },
      error: () => {
        if (statusSpan) {
          statusSpan.innerHTML = `<span class='text-danger'>Thất bại</span> <button class='btn btn-sm btn-close ms-1'></button>`;
          statusSpan
            .querySelector('.btn-close')
            ?.addEventListener('click', () => (statusSpan.innerHTML = ''));
        }
      },
    });
  }

  openScheduleModal(scriptId: string, scriptName: string): void {
    this.selectedScriptId = scriptId;
    this.selectedScriptName = scriptName;
    this.modalService.open(this.scheduleModal, { size: 'lg' });
  }

  fetchLogs(scriptId: string): void {
    this.loading = true;
    this.rpaService.getLogs(scriptId).subscribe({
      next: (res) => {
        this.logs = res.data.content;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  editLog(log: Log): void {
    this.selectedLog = { ...log };
    this.selectedScriptId = log.scriptId;
    this.modalService.open(this.logModal);
  }

  saveLog(log: Partial<Log>): void {
    this.loading = true;
    this.rpaService.updateLog(log.id, log).subscribe({
      next: (response) => {
        const result = response as ApiReturnModel;
        if (result.code === 0) {
          this.fetchLogs(log.scriptId);
          this.modalService.dismissAll();
          this.toastrService.success(result.message);
          return;
        }
        this.toastrService.error(result.message);
      },
      error: (error) => {
        this.loading = false;
        this.toastrService.error(error.message);
      },
    });
  }

  deleteLog(id: string, scriptId: string): void {
    if (!confirm('Xóa log này?')) return;
    this.loading = true;
    this.rpaService.deleteLog(id).subscribe({
      next: (response) => {
        const result = response as ApiReturnModel;
        if (result.code === 0) {
          this.fetchLogs(scriptId);
          this.modalService.dismissAll();
          this.toastrService.success(result.message);
          return;
        }
        this.toastrService.error(result.message);
      },
      error: (error) => {
        this.loading = false;
        this.toastrService.error(error.message);
      },
    });
  }
}
