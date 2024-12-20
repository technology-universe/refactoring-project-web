import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectboxTableComponent } from './selectbox-table.component';

describe('SelectboxTableComponent', () => {
  let component: SelectboxTableComponent;
  let fixture: ComponentFixture<SelectboxTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectboxTableComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectboxTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
