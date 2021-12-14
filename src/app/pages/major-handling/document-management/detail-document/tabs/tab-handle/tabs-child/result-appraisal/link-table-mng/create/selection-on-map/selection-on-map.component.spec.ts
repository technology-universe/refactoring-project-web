import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectionOnMapForDocComponent } from './selection-on-map.component';

describe('SelectionOnMapComponent', () => {
  let component: SelectionOnMapForDocComponent;
  let fixture: ComponentFixture<SelectionOnMapForDocComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectionOnMapForDocComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectionOnMapForDocComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
