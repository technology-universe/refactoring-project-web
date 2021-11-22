import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatusDocIdComponent as StatusDocIdComponent } from './status-doc.component';

describe('StatusDocComponent', () => {
  let component: StatusDocIdComponent;
  let fixture: ComponentFixture<StatusDocIdComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StatusDocIdComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StatusDocIdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
