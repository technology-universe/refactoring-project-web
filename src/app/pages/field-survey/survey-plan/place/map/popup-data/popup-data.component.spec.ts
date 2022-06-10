import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopupDataSurveyComponent } from './popup-data.component';

describe('PopupDataSurveyComponent', () => {
  let component: PopupDataSurveyComponent;
  let fixture: ComponentFixture<PopupDataSurveyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PopupDataSurveyComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PopupDataSurveyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
