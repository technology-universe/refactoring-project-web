import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TableBusinessProcessComponent } from './table-business-process.component';

describe('TableBusinessProcessComponent', () => {
  let component: TableBusinessProcessComponent;
  let fixture: ComponentFixture<TableBusinessProcessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TableBusinessProcessComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TableBusinessProcessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
