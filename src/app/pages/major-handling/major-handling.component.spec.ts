import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MajorHandlingComponent } from './major-handling.component';

describe('MajorHandlingComponent', () => {
  let component: MajorHandlingComponent;
  let fixture: ComponentFixture<MajorHandlingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MajorHandlingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MajorHandlingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
