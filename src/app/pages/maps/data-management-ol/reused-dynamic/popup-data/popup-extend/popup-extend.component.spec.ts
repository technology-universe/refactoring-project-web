import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopupExtendDynamicComponent } from './popup-extend.component';

describe('PopupExtendComponent', () => {
  let component: PopupExtendDynamicComponent;
  let fixture: ComponentFixture<PopupExtendDynamicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PopupExtendDynamicComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PopupExtendDynamicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
