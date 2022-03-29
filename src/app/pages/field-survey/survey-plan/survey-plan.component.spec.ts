import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SurveyPlanComponent } from './survey-plan.component';

describe('SurveyPlanComponent', () => {
  let component: SurveyPlanComponent;
  let fixture: ComponentFixture<SurveyPlanComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SurveyPlanComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SurveyPlanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
