import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequiredNotifyComponent } from './required-notify.component';

describe('RequiredNotifyComponent', () => {
  let component: RequiredNotifyComponent;
  let fixture: ComponentFixture<RequiredNotifyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RequiredNotifyComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequiredNotifyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
