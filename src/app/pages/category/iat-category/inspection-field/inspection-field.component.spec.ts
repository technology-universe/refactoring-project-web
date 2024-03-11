import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InspectionFieldComponent } from './inspection-field.component';

describe('InspectionFieldComponent', () => {
  let component: InspectionFieldComponent;
  let fixture: ComponentFixture<InspectionFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InspectionFieldComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InspectionFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
