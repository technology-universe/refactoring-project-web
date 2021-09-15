import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Report2FullComponent } from './report2-full.component';

describe('Report2FullComponent', () => {
  let component: Report2FullComponent;
  let fixture: ComponentFixture<Report2FullComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Report2FullComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(Report2FullComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
