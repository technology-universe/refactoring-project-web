import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RpaService } from '@core/services/rpa/rpa.service';
import { Schedule } from '@core/models/rpa.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-schedule-modal',
  templateUrl: './schedule-modal.component.html',
})
export class ScheduleModalComponent {
  @Input() scriptId: string;
  @Input() scriptName: string;
  @Output() close = new EventEmitter<void>();

  schedules: Schedule[] = [];
  scheduleForm: FormGroup;
  loading = false;
  showForm = false;
  editMode = false;

  constructor(
    private rpaService: RpaService,
    private fb: FormBuilder,
    private toastrService: ToastrService
  ) {
    this.scheduleForm = this.fb.group({
      id: [''],
      name: ['', Validators.required],
      repeatType: [''],
      monthlyDate: [''],
      weeklyDay: [''],
      intervalMinutes: [''],
      scheduleTime: [''],
      isActive: [true],
    });
  }

  ngOnInit(): void {
    this.fetchSchedules();
  }

  fetchSchedules(): void {
    this.loading = true;
    this.rpaService.getSchedules(this.scriptId).subscribe({
      next: (res) => {
        this.schedules = res.data.content;
        this.loading = false;
      },
      error: () => {
        this.schedules = [];
        this.loading = false;
      },
    });
  }

  addScheduleForm(): void {
    this.editMode = false;
    this.scheduleForm.reset({ isActive: true });
    this.showForm = true;
  }

  editSchedule(schedule: Schedule): void {
    this.editMode = true;
    this.scheduleForm.patchValue({
      id: schedule.id,
      name: schedule.name,
      isActive: schedule.isActive,
    });
    const [min, hour, day, month, dow] = schedule.cronExpression.split(' ');
    this.scheduleForm.patchValue({
      scheduleTime: `${hour.padStart(2, '0')}:${min.padStart(2, '0')}`,
    });
    if (schedule.cronExpression.startsWith('*/')) {
      this.scheduleForm.patchValue({
        repeatType: 'interval',
        intervalMinutes: min.replace('*/', ''),
      });
    } else if (day !== '*' && month === '*' && dow === '*') {
      const date = new Date();
      date.setDate(parseInt(day));
      this.scheduleForm.patchValue({
        repeatType: 'monthly',
        monthlyDate: date.toISOString().split('T')[0],
      });
    } else if (dow !== '*') {
      this.scheduleForm.patchValue({
        repeatType: 'weekly',
        weeklyDay: dow,
      });
    } else if (day === '*' && dow === '*') {
      this.scheduleForm.patchValue({
        repeatType: 'daily',
      });
    }
    this.showForm = true;
  }

  saveSchedule(): void {
    if (this.scheduleForm.invalid) return;
    const {
      id,
      name,
      isActive,
      scheduleTime,
      repeatType,
      monthlyDate,
      weeklyDay,
      intervalMinutes,
    } = this.scheduleForm.value;
    let cronExpression = '';
    if (repeatType === 'monthly') {
      const date = new Date(monthlyDate);
      cronExpression = `${scheduleTime.split(':')[1]} ${
        scheduleTime.split(':')[0]
      } ${date.getDate()} * *`;
    } else if (repeatType === 'weekly') {
      cronExpression = `${scheduleTime.split(':')[1]} ${
        scheduleTime.split(':')[0]
      } * * ${weeklyDay}`;
    } else if (repeatType === 'daily') {
      cronExpression = `${scheduleTime.split(':')[1]} ${
        scheduleTime.split(':')[0]
      } * * *`;
    } else if (repeatType === 'interval') {
      cronExpression = `*/${intervalMinutes} * * * *`;
    } else {
      alert('Vui lòng chọn loại lặp');
      return;
    }
    const payload: Partial<Schedule> = {
      scriptId: this.scriptId,
      name: name,
      cronExpression: cronExpression,
      isActive: isActive,
    };
    this.loading = true;
    const request = id
      ? this.rpaService.updateSchedule(id, payload)
      : this.rpaService.createSchedule(payload);
    request.subscribe({
      next: (response) => {
        const result = response as ApiReturnModel;
        if (result.code === 0) {
          this.scheduleForm.reset({ isActive: true });
          this.showForm = false;
          this.fetchSchedules();
          this.toastrService.success(result.message);
          return;
        }
        this.toastrService.error(result.message);
      },
      error: (error) => {
        this.loading = false;
        this.toastrService.error('Lỗi khi lưu lịch: ' + error.message);
      },
    });
  }

  deleteSchedule(id: string): void {
    if (!confirm('Xóa lịch này?')) return;
    this.loading = true;
    this.rpaService.deleteSchedule(id).subscribe({
      next: (response) => {
        const result = response as ApiReturnModel;
        if (result.code === 0) {
          this.fetchSchedules();
          this.toastrService.success(result.message);
          return;
        }
        this.toastrService.error(result.message);
      },
      error: (error) => {
        this.loading = false;
        this.toastrService.error('Lỗi khi lưu lịch: ' + error.message);
      },
    });
  }

  parseCron(cron: string): string {
    const [min, hour, day, month, dow] = cron.split(' ');
    if (cron.startsWith('*/')) {
      return `Mỗi ${min.replace('*/', '')} phút`;
    } else if (dow !== '*') {
      const days = [
        'Chủ nhật',
        'Thứ hai',
        'Thứ ba',
        'Thứ tư',
        'Thứ năm',
        'Thứ sáu',
        'Thứ bảy',
      ];
      return `Lúc ${hour.padStart(2, '0')}:${min.padStart(2, '0')} vào ${
        days[parseInt(dow)]
      }`;
    } else if (day !== '*') {
      return `Lúc ${hour.padStart(2, '0')}:${min.padStart(
        2,
        '0'
      )} vào ngày ${day} hàng tháng`;
    }
    return `Hàng ngày lúc ${hour.padStart(2, '0')}:${min.padStart(2, '0')}`;
  }
}
