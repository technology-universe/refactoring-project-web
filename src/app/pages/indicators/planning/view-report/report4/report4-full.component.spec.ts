import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Report4FullComponent } from './report4-full.component';

describe('Report4FullComponent', () => {
  let component: Report4FullComponent;
  let fixture: ComponentFixture<Report4FullComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Report4FullComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(Report4FullComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
