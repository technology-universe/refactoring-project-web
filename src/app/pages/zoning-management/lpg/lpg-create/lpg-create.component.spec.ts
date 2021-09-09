import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LpgCreateComponent } from './lpg-create.component';

describe('LpgCreateComponent', () => {
  let component: LpgCreateComponent;
  let fixture: ComponentFixture<LpgCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LpgCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LpgCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
