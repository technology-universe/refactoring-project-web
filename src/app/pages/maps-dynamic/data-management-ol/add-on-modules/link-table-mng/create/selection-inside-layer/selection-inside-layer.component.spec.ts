import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectionInsideLayerComponent } from './selection-inside-layer.component';

describe('SelectionInsideLayerComponent', () => {
  let component: SelectionInsideLayerComponent;
  let fixture: ComponentFixture<SelectionInsideLayerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectionInsideLayerComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectionInsideLayerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
