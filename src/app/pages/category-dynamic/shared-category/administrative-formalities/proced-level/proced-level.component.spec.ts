import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcedLevelComponent } from './proced-level.component';

describe('ProcedLevelComponent', () => {
  let component: ProcedLevelComponent;
  let fixture: ComponentFixture<ProcedLevelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProcedLevelComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcedLevelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
