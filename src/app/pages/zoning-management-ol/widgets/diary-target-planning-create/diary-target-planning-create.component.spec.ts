import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiaryTargetPlanningCreateComponent } from './diary-target-planning-create.component';

describe('DiaryTargetPlanningCreateComponent', () => {
  let component: DiaryTargetPlanningCreateComponent;
  let fixture: ComponentFixture<DiaryTargetPlanningCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DiaryTargetPlanningCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiaryTargetPlanningCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
