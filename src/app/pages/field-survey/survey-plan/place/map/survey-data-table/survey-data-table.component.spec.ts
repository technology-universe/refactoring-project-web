import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SurveyDataTableComponent } from './survey-data-table.component';

describe('SurveyDataTableComponent', () => {
  let component: SurveyDataTableComponent;
  let fixture: ComponentFixture<SurveyDataTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SurveyDataTableComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SurveyDataTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
