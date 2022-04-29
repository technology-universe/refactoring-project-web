import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignSurveyorComponent } from './assign-surveyor.component';

describe('AssignSurveyorComponent', () => {
  let component: AssignSurveyorComponent;
  let fixture: ComponentFixture<AssignSurveyorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignSurveyorComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignSurveyorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
