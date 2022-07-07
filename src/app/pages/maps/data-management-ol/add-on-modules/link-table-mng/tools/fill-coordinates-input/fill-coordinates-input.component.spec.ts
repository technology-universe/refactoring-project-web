import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FillCoordinatesInputComponent } from './fill-coordinates-input.component';

describe('FillCoordinatesInputComponent', () => {
  let component: FillCoordinatesInputComponent;
  let fixture: ComponentFixture<FillCoordinatesInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FillCoordinatesInputComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FillCoordinatesInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
