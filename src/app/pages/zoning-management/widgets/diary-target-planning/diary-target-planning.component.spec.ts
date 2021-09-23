import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiaryTargetPlanningComponent } from './diary-target-planning.component';

describe('DiaryTargetPlanningComponent', () => {
  let component: DiaryTargetPlanningComponent;
  let fixture: ComponentFixture<DiaryTargetPlanningComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DiaryTargetPlanningComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiaryTargetPlanningComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
