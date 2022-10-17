import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiaryPlanningComponent } from './diary-planning.component';

describe('DiaryPlanningComponent', () => {
  let component: DiaryPlanningComponent;
  let fixture: ComponentFixture<DiaryPlanningComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DiaryPlanningComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiaryPlanningComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
