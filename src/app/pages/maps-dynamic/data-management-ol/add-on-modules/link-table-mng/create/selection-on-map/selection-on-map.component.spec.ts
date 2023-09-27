import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectionOnMapComponent } from './selection-on-map.component';

describe('SelectionOnMapComponent', () => {
  let component: SelectionOnMapComponent;
  let fixture: ComponentFixture<SelectionOnMapComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectionOnMapComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectionOnMapComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
