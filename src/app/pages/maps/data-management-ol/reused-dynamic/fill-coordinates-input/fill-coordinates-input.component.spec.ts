import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FillCoordinatesInputDynamicComponent } from './fill-coordinates-input.component';

describe('FillCoordinatesInputComponent', () => {
  let component: FillCoordinatesInputDynamicComponent;
  let fixture: ComponentFixture<FillCoordinatesInputDynamicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FillCoordinatesInputDynamicComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FillCoordinatesInputDynamicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
