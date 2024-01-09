import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopupDataDynamicComponent } from './popup-data.component';

describe('PopupDataComponent', () => {
  let component: PopupDataDynamicComponent;
  let fixture: ComponentFixture<PopupDataDynamicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PopupDataDynamicComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PopupDataDynamicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
