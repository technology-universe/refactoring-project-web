import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatalistExtendedComponent } from './datalist-extended.component';

describe('DatalistExtendedComponent', () => {
  let component: DatalistExtendedComponent;
  let fixture: ComponentFixture<DatalistExtendedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DatalistExtendedComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DatalistExtendedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
