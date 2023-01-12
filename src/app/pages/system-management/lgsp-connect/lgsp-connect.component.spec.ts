import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LgspConnectComponent } from './lgsp-connect.component';

describe('LgspConnectComponent', () => {
  let component: LgspConnectComponent;
  let fixture: ComponentFixture<LgspConnectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LgspConnectComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LgspConnectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
