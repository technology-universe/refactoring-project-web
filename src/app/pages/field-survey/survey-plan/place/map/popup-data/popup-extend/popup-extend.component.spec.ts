import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopupExtendSurveyComponent } from './popup-extend.component';

describe('PopupExtendSurveyComponent', () => {
  let component: PopupExtendSurveyComponent;
  let fixture: ComponentFixture<PopupExtendSurveyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PopupExtendSurveyComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PopupExtendSurveyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
