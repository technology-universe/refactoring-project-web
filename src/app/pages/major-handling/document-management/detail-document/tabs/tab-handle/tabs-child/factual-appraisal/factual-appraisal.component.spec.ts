import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FactualAppraisalComponent } from './factual-appraisal.component';

describe('FactualAppraisalComponent', () => {
  let component: FactualAppraisalComponent;
  let fixture: ComponentFixture<FactualAppraisalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FactualAppraisalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FactualAppraisalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
