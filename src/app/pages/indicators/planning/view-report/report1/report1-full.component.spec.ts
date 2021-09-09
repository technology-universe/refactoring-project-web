import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Report1FullComponent } from './report1-full.component';

describe('Report1FullComponent', () => {
  let component: Report1FullComponent;
  let fixture: ComponentFixture<Report1FullComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Report1FullComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(Report1FullComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
