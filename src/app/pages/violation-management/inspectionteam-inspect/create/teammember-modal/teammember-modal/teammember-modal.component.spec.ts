import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeammemberModalComponent } from './teammember-modal.component';

describe('TeammemberModalComponent', () => {
  let component: TeammemberModalComponent;
  let fixture: ComponentFixture<TeammemberModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TeammemberModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TeammemberModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
