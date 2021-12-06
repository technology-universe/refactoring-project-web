import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultAppraisalComponent } from './result-appraisal.component';

describe('ResultAppraisalComponent', () => {
  let component: ResultAppraisalComponent;
  let fixture: ComponentFixture<ResultAppraisalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResultAppraisalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultAppraisalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
