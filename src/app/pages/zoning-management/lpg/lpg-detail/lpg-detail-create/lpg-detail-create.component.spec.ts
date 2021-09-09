import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LpgDetailCreateComponent } from './lpg-detail-create.component';

describe('LpgDetailCreateComponent', () => {
  let component: LpgDetailCreateComponent;
  let fixture: ComponentFixture<LpgDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LpgDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LpgDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
