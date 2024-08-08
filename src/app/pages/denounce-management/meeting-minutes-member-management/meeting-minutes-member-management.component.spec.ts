import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingMinutesMemberManagementComponent } from './meeting-minutes-member-management.component';

describe('MeetingMinutesMemberManagementComponent', () => {
  let component: MeetingMinutesMemberManagementComponent;
  let fixture: ComponentFixture<MeetingMinutesMemberManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MeetingMinutesMemberManagementComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MeetingMinutesMemberManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
