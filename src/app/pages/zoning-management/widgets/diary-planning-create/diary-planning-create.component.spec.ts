import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiaryPlanningCreateComponent } from './diary-planning-create.component';

describe('DiaryPlanningCreateComponent', () => {
  let component: DiaryPlanningCreateComponent;
  let fixture: ComponentFixture<DiaryPlanningCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DiaryPlanningCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiaryPlanningCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
