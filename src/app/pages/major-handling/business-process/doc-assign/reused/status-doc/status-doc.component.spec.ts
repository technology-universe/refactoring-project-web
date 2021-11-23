import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatusDocComponent } from './status-doc.component';

describe('StatusDocComponent', () => {
  let component: StatusDocComponent;
  let fixture: ComponentFixture<StatusDocComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StatusDocComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StatusDocComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
