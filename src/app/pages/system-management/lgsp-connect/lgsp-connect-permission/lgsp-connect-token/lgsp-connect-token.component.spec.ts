import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LgspConnectTokenComponent } from './lgsp-connect-token.component';

describe('LgspConnectTokenComponent', () => {
  let component: LgspConnectTokenComponent;
  let fixture: ComponentFixture<LgspConnectTokenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LgspConnectTokenComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LgspConnectTokenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
