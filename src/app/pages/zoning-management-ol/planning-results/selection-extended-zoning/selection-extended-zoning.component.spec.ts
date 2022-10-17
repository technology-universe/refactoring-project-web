import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectionExtendedZoningComponent } from './selection-extended-zoning.component';

describe('SelectionExtendedZoningComponent', () => {
  let component: SelectionExtendedZoningComponent;
  let fixture: ComponentFixture<SelectionExtendedZoningComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectionExtendedZoningComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectionExtendedZoningComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
