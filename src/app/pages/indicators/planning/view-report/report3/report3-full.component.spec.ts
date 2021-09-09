import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Report3FullComponent } from './report3-full.component';

describe('Report3FullComponent', () => {
  let component: Report3FullComponent;
  let fixture: ComponentFixture<Report3FullComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Report3FullComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(Report3FullComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
