import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivitySupervisionComponent } from './activity-supervision.component';

describe('ActivitySupervisionComponent', () => {
  let component: ActivitySupervisionComponent;
  let fixture: ComponentFixture<ActivitySupervisionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ActivitySupervisionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ActivitySupervisionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
