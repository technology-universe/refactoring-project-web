import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeadlineDiaryComponent } from './deadline-diary.component';

describe('DeadlineDiaryComponent', () => {
  let component: DeadlineDiaryComponent;
  let fixture: ComponentFixture<DeadlineDiaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DeadlineDiaryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DeadlineDiaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
