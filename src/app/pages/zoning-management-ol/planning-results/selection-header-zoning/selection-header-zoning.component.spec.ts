import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectionHeaderZoningComponent } from './selection-header-zoning.component';

describe('SelectionHeaderZoningComponent', () => {
  let component: SelectionHeaderZoningComponent;
  let fixture: ComponentFixture<SelectionHeaderZoningComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectionHeaderZoningComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectionHeaderZoningComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
