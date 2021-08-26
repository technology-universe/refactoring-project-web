import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopupDataWardComponent } from './popup-data-ward.component';

describe('PopupDataWardComponent', () => {
  let component: PopupDataWardComponent;
  let fixture: ComponentFixture<PopupDataWardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PopupDataWardComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PopupDataWardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
