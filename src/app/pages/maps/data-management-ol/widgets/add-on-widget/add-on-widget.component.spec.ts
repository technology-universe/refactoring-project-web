import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddOnWidgetComponent } from './add-on-widget.component';

describe('AddOnWidgetComponent', () => {
  let component: AddOnWidgetComponent;
  let fixture: ComponentFixture<AddOnWidgetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddOnWidgetComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddOnWidgetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
