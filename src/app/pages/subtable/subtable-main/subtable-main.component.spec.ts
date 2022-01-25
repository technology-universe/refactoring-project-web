import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubtableMainComponent } from './subtable-main.component';

describe('SubtableMainComponent', () => {
  let component: SubtableMainComponent;
  let fixture: ComponentFixture<SubtableMainComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SubtableMainComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SubtableMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
