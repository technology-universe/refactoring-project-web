import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectionExtendedComponent } from './selection-extended.component';

describe('SelectionExtendedComponent', () => {
  let component: SelectionExtendedComponent;
  let fixture: ComponentFixture<SelectionExtendedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectionExtendedComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectionExtendedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
