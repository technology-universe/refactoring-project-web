import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataSynthesisComponent } from './data-synthesis.component';

describe('DataSynthesisComponent', () => {
  let component: DataSynthesisComponent;
  let fixture: ComponentFixture<DataSynthesisComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DataSynthesisComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DataSynthesisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
