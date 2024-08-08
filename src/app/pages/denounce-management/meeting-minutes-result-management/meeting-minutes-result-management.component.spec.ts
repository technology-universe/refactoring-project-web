import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingMinutesResultManagementComponent } from './meeting-minutes-result-management.component';

describe('MeetingMinutesResultManagementComponent', () => {
  let component: MeetingMinutesResultManagementComponent;
  let fixture: ComponentFixture<MeetingMinutesResultManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MeetingMinutesResultManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MeetingMinutesResultManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
