import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormTypeSectionComponent } from './form-type-section.component';

describe('FormReportLoadComponent', () => {
  let component: FormTypeSectionComponent;
  let fixture: ComponentFixture<FormTypeSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormTypeSectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormTypeSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
