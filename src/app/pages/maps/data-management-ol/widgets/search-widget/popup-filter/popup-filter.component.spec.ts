import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopupFilterComponent } from './popup-filter.component';

describe('PopupFilterComponent', () => {
  let component: PopupFilterComponent;
  let fixture: ComponentFixture<PopupFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PopupFilterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PopupFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
